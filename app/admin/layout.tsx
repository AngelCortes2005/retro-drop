import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { logout } from '@/actions/auth.actions'
import { ShieldCheck, Store, Star, LogOut, ScrollText, ArrowUpLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Use service role to avoid RLS recursion
    const service = createServiceClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { persistSession: false } }
    )
    const { data: userData } = await service.from('users').select('role').eq('id', user.id).single()
    if (!userData || userData.role !== 'admin') redirect('/')

    const navItems = [
        { href: '/admin/tiendas', label: 'Tiendas', icon: Store },
        { href: '/admin/destacados', label: 'Destacados', icon: Star },
        { href: '/admin/logs', label: 'Logs', icon: ScrollText },
    ]

    return (
        <div className="min-h-screen bg-[var(--color-background)] flex">
            {/* Sidebar */}
            <aside className="w-52 shrink-0 border-r border-[var(--color-border)] flex flex-col bg-[var(--color-card)] sticky top-0 h-screen overflow-hidden">
                {/* Brand */}
                <div className="p-5 border-b border-[var(--color-border)]">
                    <Link href="/" className="brand-mark text-base">
                        RETRO<span>DROP</span>
                    </Link>
                    <div className="flex items-center gap-1.5 mt-3">
                        <ShieldCheck className="h-3 w-3 text-[var(--color-clay)]" />
                        <span className="label-overline text-[var(--color-clay)]">Admin</span>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 py-3">
                    {navItems.map(({ href, label, icon: Icon }) => (
                        <Link key={href} href={href} className="nav-link">
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            {label}
                        </Link>
                    ))}
                </nav>

                {/* Footer */}
                <div className="border-t border-[var(--color-border)] p-3 space-y-1">
                    <Link href="/" className="nav-link text-[0.6rem]">
                        <ArrowUpLeft className="h-3 w-3" />
                        Ver sitio
                    </Link>
                    <form action={logout}>
                        <button type="submit" className="nav-link w-full text-left">
                            <LogOut className="h-3.5 w-3.5 shrink-0" />
                            Salir
                        </button>
                    </form>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 min-w-0 overflow-auto">
                {children}
            </main>
        </div>
    )
}
