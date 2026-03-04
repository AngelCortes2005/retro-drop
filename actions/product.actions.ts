'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { assertProductLimit, PLAN_LIMIT_MESSAGES } from '@/lib/business-rules'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

async function getAuthStore() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('UNAUTHORIZED')

    const service = createServiceRoleClient()
    const { data: store } = await service
        .from('stores')
        .select('id, plan, status')
        .eq('user_id', user.id)
        .single()

    if (!store || store.status !== 'approved') throw new Error('STORE_NOT_APPROVED')
    return { store, service }
}

async function verifyProductOwnership(service: ReturnType<typeof createServiceRoleClient>, productId: string, storeId: string) {
    const { data: product } = await service
        .from('products')
        .select('id, drop_id, drops(store_id)')
        .eq('id', productId)
        .single()

    if (!product) return false
    const drops = product.drops as { store_id: string } | null
    return drops?.store_id === storeId
}

const ProductSchema = z.object({
    name: z.string().min(2, 'Nombre requerido'),
    description: z.string().optional(),
    price: z.coerce.number().min(0, 'Precio inválido'),
    size: z.string().optional(),
    brand: z.string().optional(),
    condition: z.enum(['excellent', 'good', 'fair']).optional(),
})

export type ProductFormState = { error?: string; productId?: string }

export async function createProduct(
    dropId: string,
    _prev: ProductFormState,
    formData: FormData
): Promise<ProductFormState> {
    try {
        const { store, service } = await getAuthStore()

        // Verify drop belongs to this store
        const { data: drop } = await service
            .from('drops')
            .select('id, store_id')
            .eq('id', dropId)
            .single()

        if (!drop || drop.store_id !== store.id) return { error: 'No autorizado' }

        // Validate product limit
        const { count } = await service
            .from('products')
            .select('id', { count: 'exact', head: true })
            .eq('drop_id', dropId)

        assertProductLimit(store.plan as 'free' | 'premium', count ?? 0)

        const parsed = ProductSchema.safeParse({
            name: formData.get('name'),
            description: formData.get('description'),
            price: formData.get('price'),
            size: formData.get('size'),
            brand: formData.get('brand'),
            condition: formData.get('condition'),
        })
        if (!parsed.success) return { error: parsed.error.issues[0].message }

        const { name, description, price, size, brand, condition } = parsed.data

        const { data: product, error } = await service
            .from('products')
            .insert({
                drop_id: dropId,
                name,
                description: description || null,
                price,
                size: size || null,
                brand: brand || null,
                condition: condition || null,
                image_urls: [],
                status: 'available',
            })
            .select('id')
            .single()

        if (error || !product) return { error: 'Error al crear el producto' }

        revalidatePath(`/dashboard/productos/${dropId}`)
        return { productId: product.id }
    } catch (e: any) {
        return { error: PLAN_LIMIT_MESSAGES[e.message] ?? 'Error inesperado' }
    }
}

export async function markProductAsSold(productId: string): Promise<{ error?: string }> {
    try {
        const { store, service } = await getAuthStore()

        const isOwner = await verifyProductOwnership(service, productId, store.id)
        if (!isOwner) return { error: 'No autorizado' }

        await service.from('products').update({ status: 'sold' }).eq('id', productId)
        revalidatePath('/dashboard')
        return {}
    } catch {
        return { error: 'Error al marcar como vendido' }
    }
}

export async function deleteProduct(productId: string, dropId: string): Promise<{ error?: string }> {
    try {
        const { store, service } = await getAuthStore()

        const isOwner = await verifyProductOwnership(service, productId, store.id)
        if (!isOwner) return { error: 'No autorizado' }

        await service.from('products').delete().eq('id', productId)
        revalidatePath(`/dashboard/productos/${dropId}`)
        return {}
    } catch {
        return { error: 'Error al eliminar el producto' }
    }
}
