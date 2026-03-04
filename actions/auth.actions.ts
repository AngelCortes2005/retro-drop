'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { slugify, randomSuffix } from '@/lib/slugify'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const RegisterStoreSchema = z.object({
    fullName: z.string().min(2, 'Nombre requerido'),
    email: z.string().email('Email inválido'),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    storeName: z.string().min(2, 'Nombre de tienda requerido'),
    whatsapp: z.string().min(8, 'WhatsApp requerido'),
    description: z.string().optional(),
    instagram: z.string().optional(),
})

export type RegisterStoreState = {
    error?: string
    success?: boolean
}

export async function registerStore(
    _prev: RegisterStoreState,
    formData: FormData
): Promise<RegisterStoreState> {
    const parsed = RegisterStoreSchema.safeParse({
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        password: formData.get('password'),
        storeName: formData.get('storeName'),
        whatsapp: formData.get('whatsapp'),
        description: formData.get('description'),
        instagram: formData.get('instagram'),
    })

    if (!parsed.success) {
        return { error: parsed.error.issues[0].message }
    }

    const { fullName, email, password, storeName, whatsapp, description, instagram } = parsed.data

    const supabase = await createClient()

    // 1. Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: { full_name: fullName, role: 'tienda' },
        },
    })

    if (authError || !authData.user) {
        return { error: authError?.message ?? 'Error al crear cuenta' }
    }

    // 2. Generate unique slug for the store
    const service = createServiceRoleClient()
    let slug = slugify(storeName)
    const { count } = await service
        .from('stores')
        .select('id', { count: 'exact', head: true })
        .eq('slug', slug)

    if (count && count > 0) {
        slug = slugify(storeName) + '-' + randomSuffix()
    }

    // 3. Create store (trigger already created users row)
    const { error: storeError } = await service.from('stores').insert({
        user_id: authData.user.id,
        name: storeName,
        slug,
        whatsapp,
        description: description || null,
        instagram: instagram || null,
        plan: 'free',
        status: 'pending',
    })

    if (storeError) {
        return { error: 'Error al crear la tienda. Intenta de nuevo.' }
    }

    return { success: true }
}

export async function logout() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
}

export async function loginAction(
    _prev: { error?: string },
    formData: FormData
): Promise<{ error?: string }> {
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!email || !password) return { error: 'Email y contraseña requeridos' }

    const supabase = await createClient()
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error || !authData.user) return { error: 'Credenciales incorrectas' }

    // Consultar rol para redirigir correctamente
    const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('id', authData.user.id)
        .single()

    if (userData?.role === 'admin') {
        redirect('/admin/tiendas')
    }

    redirect('/dashboard/drops')
}
