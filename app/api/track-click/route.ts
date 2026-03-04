import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { isRateLimited } from '@/lib/rate-limit'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
    // Rate limit: 10 clicks per minute per IP
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'

    if (isRateLimited(ip, { limit: 10, windowMs: 60_000 })) {
        return new Response('Too many requests', { status: 429 })
    }

    try {
        const { productId, dropId, storeId } = await req.json()

        // Basic validation
        if (!storeId) return new Response('Bad request', { status: 400 })

        const service = createServiceRoleClient()
        await service.from('whatsapp_clicks').insert({
            product_id: productId ?? null,
            drop_id: dropId ?? null,
            store_id: storeId,
            user_agent: req.headers.get('user-agent'),
            referrer: req.headers.get('referer'),
        })

        return new Response('ok', { status: 200 })
    } catch {
        // Silently fail — tracking must never break UX
        return new Response('ok', { status: 200 })
    }
}
