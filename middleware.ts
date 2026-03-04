import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'

// Service role client — bypasses RLS for internal role checks
function getServiceClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { persistSession: false } }
    )
}

export async function middleware(request: NextRequest) {
    let supabaseResponse = NextResponse.next({ request })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    )
                    supabaseResponse = NextResponse.next({ request })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    const path = request.nextUrl.pathname

    // --- Dashboard guard: must be role 'tienda' with approved store ---
    if (path.startsWith('/dashboard')) {
        if (!user) {
            return NextResponse.redirect(new URL('/login', request.url))
        }

        const service = getServiceClient()
        const { data: userData } = await service
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single()

        if (!userData || userData.role !== 'tienda') {
            return NextResponse.redirect(new URL('/', request.url))
        }

        const { data: store } = await service
            .from('stores')
            .select('status')
            .eq('user_id', user.id)
            .single()

        if (!store) {
            return NextResponse.redirect(new URL('/registro', request.url))
        }
        if (store.status === 'pending') {
            return NextResponse.redirect(new URL('/pending-approval', request.url))
        }
        if (store.status === 'suspended') {
            return NextResponse.redirect(new URL('/cuenta-suspendida', request.url))
        }
    }

    // --- Admin guard: must be role 'admin' ---
    if (path.startsWith('/admin')) {
        if (!user) {
            return NextResponse.redirect(new URL('/login', request.url))
        }

        const service = getServiceClient()
        const { data: userData } = await service
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single()

        if (!userData || userData.role !== 'admin') {
            return NextResponse.redirect(new URL('/', request.url))
        }
    }

    // --- Redirect logged-in users away from login/registro ---
    if (user && (path === '/login' || path === '/registro')) {
        const service = getServiceClient()
        const { data: userData } = await service
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single()

        if (userData?.role === 'admin') {
            return NextResponse.redirect(new URL('/admin/tiendas', request.url))
        }
        return NextResponse.redirect(new URL('/dashboard/drops', request.url))
    }

    return supabaseResponse
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
