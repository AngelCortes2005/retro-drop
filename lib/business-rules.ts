export const PLAN_LIMITS = {
    free: {
        maxActiveDrops: 1,
        maxProductsPerDrop: 10,
    },
    premium: {
        maxActiveDrops: Infinity,
        maxProductsPerDrop: Infinity,
    },
} as const

export type Plan = keyof typeof PLAN_LIMITS

/** Throws if the store has reached its active drops limit */
export async function assertDropLimit(
    storeId: string,
    plan: Plan,
    currentActiveCount: number
) {
    const limit = PLAN_LIMITS[plan].maxActiveDrops
    if (currentActiveCount >= limit) {
        throw new Error('PLAN_LIMIT_EXCEEDED_DROPS')
    }
}

/** Throws if the drop has reached its products limit */
export function assertProductLimit(
    plan: Plan,
    currentProductCount: number
) {
    const limit = PLAN_LIMITS[plan].maxProductsPerDrop
    if (currentProductCount >= limit) {
        throw new Error('PLAN_LIMIT_EXCEEDED_PRODUCTS')
    }
}

export const PLAN_LIMIT_MESSAGES: Record<string, string> = {
    PLAN_LIMIT_EXCEEDED_DROPS:
        'Tu plan gratuito permite solo 1 drop activo a la vez. Actualiza a Premium para drops ilimitados.',
    PLAN_LIMIT_EXCEEDED_PRODUCTS:
        'Tu plan gratuito permite hasta 10 productos por drop. Actualiza a Premium para productos ilimitados.',
}

export function buildWhatsAppLink(
    phone: string,
    productName: string,
    dropTitle: string,
    storeName: string
): string {
    // Normalize Costa Rica phone: remove spaces, dashes, +506 prefix handling
    const normalized = phone.replace(/\D/g, '').replace(/^506/, '')
    const fullNumber = `506${normalized}`

    const message = encodeURIComponent(
        `Hola! Me interesa "${productName}" del drop "${dropTitle}" de ${storeName} que vi en Retro Drop 🛍️`
    )

    return `https://wa.me/${fullNumber}?text=${message}`
}
