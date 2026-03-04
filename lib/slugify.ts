/**
 * Converts a string to a URL-friendly slug.
 * "Modas CR Vintage" → "modas-cr-vintage"
 */
export function slugify(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // remove accents
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
}

/**
 * Generates a unique slug by appending a short random suffix if needed.
 * Used for store.slug and drop.slug generation.
 */
export function generateSlug(base: string, suffix?: string): string {
    const baseSlug = slugify(base)
    if (!suffix) return baseSlug
    return `${baseSlug}-${suffix}`
}

/** Generates a short random alphanumeric suffix (4 chars) */
export function randomSuffix(): string {
    return Math.random().toString(36).slice(2, 6)
}
