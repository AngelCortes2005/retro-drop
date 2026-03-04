import { createClient } from '@/lib/supabase/server'
import type { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://retrodrop.cr'
    const supabase = await createClient()

    const { data: drops } = await supabase
        .from('drops')
        .select('slug, created_at, featured_until, stores!inner(slug, status)')
        .eq('status', 'active')
        .eq('stores.status', 'approved')

    const dropUrls: MetadataRoute.Sitemap = (drops ?? []).map((drop) => {
        const store = drop.stores as { slug: string }
        return {
            url: `${baseUrl}/tienda/${store.slug}/${drop.slug}`,
            lastModified: new Date(drop.created_at),
            changeFrequency: 'daily',
            priority: drop.featured_until && new Date(drop.featured_until) > new Date() ? 0.9 : 0.7,
        }
    })

    return [
        { url: baseUrl, lastModified: new Date(), changeFrequency: 'hourly', priority: 1 },
        ...dropUrls,
    ]
}
