'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { revalidatePath } from 'next/cache'
import { addHours, addDays } from 'date-fns'

async function verifyAdmin() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('UNAUTHORIZED')

    const service = createServiceRoleClient()
    const { data: userData } = await service
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single() as { data: { role: string } | null; error: unknown }

    if (!userData || (userData as { role: string }).role !== 'admin') throw new Error('FORBIDDEN')
    return { adminId: user.id, service }
}

async function insertLog(
    service: ReturnType<typeof createServiceRoleClient>,
    adminId: string,
    action: string,
    targetType: string,
    targetId: string,
    metadata?: Record<string, unknown>
) {
    await service.from('admin_logs').insert({
        admin_id: adminId,
        action,
        target_type: targetType,
        target_id: targetId,
        metadata: metadata ?? null,
    })
}

// ──────────────────────────────────────────────────────────────
// APPROVE STORE
// ──────────────────────────────────────────────────────────────
export async function approveStore(storeId: string): Promise<{ error?: string }> {
    try {
        const { adminId, service } = await verifyAdmin()

        await service
            .from('stores')
            .update({ status: 'approved', approved_at: new Date().toISOString() })
            .eq('id', storeId)

        await insertLog(service, adminId, 'approve_store', 'store', storeId)
        revalidatePath('/admin/tiendas')
        return {}
    } catch (e: any) {
        return { error: e.message ?? 'Error al aprobar tienda' }
    }
}

// ──────────────────────────────────────────────────────────────
// SUSPEND STORE
// ──────────────────────────────────────────────────────────────
export async function suspendStore(storeId: string): Promise<{ error?: string }> {
    try {
        const { adminId, service } = await verifyAdmin()

        await service.from('stores').update({ status: 'suspended' }).eq('id', storeId)
        await insertLog(service, adminId, 'suspend_store', 'store', storeId)
        revalidatePath('/admin/tiendas')
        return {}
    } catch (e: any) {
        return { error: e.message ?? 'Error al suspender tienda' }
    }
}

// ──────────────────────────────────────────────────────────────
// SET FEATURED DROP
// ──────────────────────────────────────────────────────────────
export async function setFeaturedDrop(
    dropId: string,
    duration: { hours?: number; days?: number }
): Promise<{ error?: string }> {
    try {
        const { adminId, service } = await verifyAdmin()

        const now = new Date()
        const until = duration.days
            ? addDays(now, duration.days)
            : addHours(now, duration.hours ?? 24)

        await service
            .from('drops')
            .update({ featured_until: until.toISOString() })
            .eq('id', dropId)

        await insertLog(service, adminId, 'set_featured', 'drop', dropId, { until: until.toISOString() })
        revalidatePath('/admin/destacados')
        revalidatePath('/')
        return {}
    } catch (e: any) {
        return { error: e.message ?? 'Error al destacar drop' }
    }
}

// ──────────────────────────────────────────────────────────────
// REMOVE FEATURED
// ──────────────────────────────────────────────────────────────
export async function removeFeaturedDrop(dropId: string): Promise<{ error?: string }> {
    try {
        const { adminId, service } = await verifyAdmin()

        await service.from('drops').update({ featured_until: null }).eq('id', dropId)
        await insertLog(service, adminId, 'remove_featured', 'drop', dropId)
        revalidatePath('/admin/destacados')
        revalidatePath('/')
        return {}
    } catch (e: any) {
        return { error: e.message ?? 'Error al quitar destacado' }
    }
}

// ──────────────────────────────────────────────────────────────
// UPGRADE STORE TO PREMIUM
// ──────────────────────────────────────────────────────────────
export async function upgradeStoreToPremium(
    storeId: string,
    notes: string
): Promise<{ error?: string }> {
    try {
        const { adminId, service } = await verifyAdmin()

        await service.from('stores').update({ plan: 'premium' }).eq('id', storeId)

        await service.from('store_subscriptions').insert({
            store_id: storeId,
            plan: 'premium',
            notes,
            created_by: adminId,
        })

        await insertLog(service, adminId, 'upgrade_to_premium', 'store', storeId, { notes })
        revalidatePath('/admin/tiendas')
        return {}
    } catch (e: any) {
        return { error: e.message ?? 'Error al actualizar plan' }
    }
}
