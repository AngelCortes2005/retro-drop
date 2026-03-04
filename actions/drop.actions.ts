'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { slugify, randomSuffix } from '@/lib/slugify'
import { assertDropLimit, assertProductLimit, PLAN_LIMIT_MESSAGES } from '@/lib/business-rules'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

// ──────────────────────────────────────────────────────────────
// Helper: get current user's store (throws if unauthorized)
// ──────────────────────────────────────────────────────────────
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
    return { store, userId: user.id, service }
}

// ──────────────────────────────────────────────────────────────
// CREATE DROP
// ──────────────────────────────────────────────────────────────
const CreateDropSchema = z.object({
    title: z.string().min(3, 'Título mínimo 3 caracteres'),
    description: z.string().optional(),
    scheduledAt: z.string().optional(),
    expiresAt: z.string().optional(),
    publishNow: z.string().optional(),
})

export type DropFormState = { error?: string; dropId?: string }
export type UpdateDropState = { error?: string; success?: boolean }

export async function createDrop(
    _prev: DropFormState,
    formData: FormData
): Promise<DropFormState> {
    try {
        const { store, service } = await getAuthStore()

        const parsed = CreateDropSchema.safeParse({
            title: formData.get('title'),
            description: formData.get('description'),
            scheduledAt: formData.get('scheduledAt'),
            expiresAt: formData.get('expiresAt'),
            publishNow: formData.get('publishNow'),
        })
        if (!parsed.success) return { error: parsed.error.issues[0].message }

        const { title, description, scheduledAt, expiresAt, publishNow } = parsed.data

        // Validate plan limits
        const { count } = await service
            .from('drops')
            .select('id', { count: 'exact', head: true })
            .eq('store_id', store.id)
            .in('status', ['scheduled', 'active'])

        await assertDropLimit(store.id, store.plan as 'free' | 'premium', count ?? 0)

        // Generate unique drop slug within the store
        let slug = slugify(title)
        const { count: slugCount } = await service
            .from('drops')
            .select('id', { count: 'exact', head: true })
            .eq('store_id', store.id)
            .eq('slug', slug)

        if (slugCount && slugCount > 0) slug = slug + '-' + randomSuffix()

        const isPublishNow = publishNow === 'true'
        const status = isPublishNow
            ? 'active'
            : scheduledAt
                ? 'scheduled'
                : 'draft'

        const { data: drop, error } = await service
            .from('drops')
            .insert({
                store_id: store.id,
                title,
                slug,
                description: description || null,
                status,
                scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
                expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
            })
            .select('id')
            .single()

        if (error || !drop) return { error: 'Error al crear el drop' }

        revalidatePath('/dashboard/drops')
        return { dropId: drop.id }
    } catch (e: any) {
        return { error: PLAN_LIMIT_MESSAGES[e.message] ?? e.message ?? 'Error inesperado' }
    }
}

// ──────────────────────────────────────────────────────────────
// UPDATE DROP (edit)
// ──────────────────────────────────────────────────────────────
const UpdateDropSchema = z.object({
    title: z.string().min(3, 'Título mínimo 3 caracteres'),
    description: z.string().optional(),
    scheduledAt: z.string().optional(),
    expiresAt: z.string().optional(),
    publishNow: z.string().optional(),
})

export async function updateDrop(
    dropId: string,
    _prev: UpdateDropState,
    formData: FormData
): Promise<UpdateDropState> {
    try {
        const { store, service } = await getAuthStore()

        // Ownership check
        const { data: existing } = await service
            .from('drops')
            .select('id, store_id, status')
            .eq('id', dropId)
            .single()

        if (!existing || existing.store_id !== store.id) return { error: 'No autorizado' }

        const parsed = UpdateDropSchema.safeParse({
            title: formData.get('title'),
            description: formData.get('description'),
            scheduledAt: formData.get('scheduledAt'),
            expiresAt: formData.get('expiresAt'),
            publishNow: formData.get('publishNow'),
        })
        if (!parsed.success) return { error: parsed.error.issues[0].message }

        const { title, description, scheduledAt, expiresAt, publishNow } = parsed.data
        const isPublishNow = publishNow === 'true'

        let newStatus = existing.status
        if (isPublishNow && existing.status === 'draft') {
            // Validate plan limits before activating
            const { count } = await service
                .from('drops')
                .select('id', { count: 'exact', head: true })
                .eq('store_id', store.id)
                .in('status', ['scheduled', 'active'])
                .neq('id', dropId)

            await assertDropLimit(store.id, store.plan as 'free' | 'premium', count ?? 0)
            newStatus = 'active'
        }

        await service.from('drops').update({
            title,
            description: description || null,
            status: newStatus,
            scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
            expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
        }).eq('id', dropId)

        revalidatePath('/dashboard/drops')
        revalidatePath(`/dashboard/drops/${dropId}`)
        return { success: true }
    } catch (e: any) {
        return { error: PLAN_LIMIT_MESSAGES[e.message] ?? e.message ?? 'Error inesperado' }
    }
}

// ──────────────────────────────────────────────────────────────
// UPDATE DROP STATUS
// ──────────────────────────────────────────────────────────────
export async function updateDropStatus(
    dropId: string,
    newStatus: 'draft' | 'active' | 'finished'
): Promise<{ error?: string }> {
    try {
        const { store, service } = await getAuthStore()

        // Ownership check
        const { data: drop } = await service
            .from('drops')
            .select('id, store_id')
            .eq('id', dropId)
            .single()

        if (!drop || drop.store_id !== store.id) return { error: 'No autorizado' }

        // If activating, validate plan limits again
        if (newStatus === 'active') {
            const { count } = await service
                .from('drops')
                .select('id', { count: 'exact', head: true })
                .eq('store_id', store.id)
                .in('status', ['scheduled', 'active'])
                .neq('id', dropId)

            await assertDropLimit(store.id, store.plan as 'free' | 'premium', count ?? 0)
        }

        await service.from('drops').update({ status: newStatus as 'draft' | 'scheduled' | 'active' | 'finished' }).eq('id', dropId)
        revalidatePath('/dashboard/drops')
        return {}
    } catch (e: any) {
        return { error: PLAN_LIMIT_MESSAGES[e.message] ?? 'Error al actualizar' }
    }
}

// ──────────────────────────────────────────────────────────────
// DELETE DROP
// ──────────────────────────────────────────────────────────────
export async function deleteDrop(dropId: string): Promise<{ error?: string }> {
    try {
        const { store, service } = await getAuthStore()

        const { data: drop } = await service
            .from('drops')
            .select('id, store_id, status')
            .eq('id', dropId)
            .single()

        if (!drop || drop.store_id !== store.id) return { error: 'No autorizado' }
        if (drop.status === 'active') return { error: 'No puedes eliminar un drop activo. Finalizalo primero.' }

        await service.from('drops').delete().eq('id', dropId)
        revalidatePath('/dashboard/drops')
        return {}
    } catch {
        return { error: 'Error al eliminar el drop' }
    }
}
