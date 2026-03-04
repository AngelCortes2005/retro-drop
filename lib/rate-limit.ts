/**
 * Simple in-memory rate limiter for MVP.
 * Upgrade to Upstash Redis when deploying to multiple Vercel instances.
 *
 * In a single serverless instance, this is sufficient for:
 * - /api/track-click: max 10 requests/min per IP
 */

type RateLimitEntry = {
    count: number
    resetAt: number
}

const store = new Map<string, RateLimitEntry>()

export function isRateLimited(
    key: string,
    { limit = 10, windowMs = 60_000 }: { limit?: number; windowMs?: number } = {}
): boolean {
    const now = Date.now()
    const entry = store.get(key)

    if (!entry || now > entry.resetAt) {
        store.set(key, { count: 1, resetAt: now + windowMs })
        return false
    }

    if (entry.count >= limit) {
        return true
    }

    entry.count++
    return false
}
