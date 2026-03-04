import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { formatCRC, formatDate, formatRelative } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import WhatsAppButton from '@/components/drops/whatsapp-button'
import Link from 'next/link'
import { ArrowLeft, Instagram, Clock, Package, ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'

type Props = { params: { storeSlug: string; dropSlug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const supabase = await createClient()
    const { data: drop } = await supabase
        .from('drops')
        .select('title, description, cover_url, stores!inner(name, slug, status)')
        .eq('slug', params.dropSlug)
        .eq('stores.slug', params.storeSlug)
        .eq('status', 'active')
        .single()

    if (!drop) return { title: 'Drop no encontrado' }
    const store = drop.stores as { name: string }

    return {
        title: `${drop.title} — ${store.name}`,
        description: drop.description?.slice(0, 155) ?? `Drop de ${store.name} en Retro Drop`,
        openGraph: { images: (drop.cover_url as string | null) ? [drop.cover_url as string] : [], type: 'website' },
    }
}

export default async function DropPage({ params }: Props) {
    const supabase = await createClient()

    const { data: drop } = await supabase
        .from('drops')
        .select(`
            id, title, slug, description, cover_url, expires_at, featured_until, created_at,
            stores!inner(id, name, slug, whatsapp, logo_url, instagram, status),
            products(id, name, description, price, size, brand, condition, image_urls, status)
        `)
        .eq('slug', params.dropSlug)
        .eq('stores.slug', params.storeSlug)
        .eq('status', 'active')
        .single()

    if (!drop) notFound()

    const store = drop.stores as any
    if (store.status !== 'approved') notFound()

    const products = (drop.products ?? []) as any[]
    const available = products.filter(p => p.status === 'available')
    const sold = products.filter(p => p.status === 'sold')

    const conditionLabel: Record<string, string> = {
        excellent: 'EXCELENTE',
        good: 'BUENO',
        fair: 'REGULAR',
    }

    return (
        <div className="min-h-screen bg-[var(--color-background)]">
            {/* Nav */}
            <nav className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-background)]/95 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
                    <Link href="/" className="brand-mark">RETRO<span>DROP</span></Link>
                    <Link href={`/tienda/${store.slug}`} className="flex items-center gap-1.5 label-overline text-[var(--color-muted-foreground)] hover:text-[var(--color-clay)] transition-colors">
                        <ArrowLeft className="h-3 w-3" />
                        {store.name}
                    </Link>
                </div>
            </nav>

            {/* Drop Hero */}
            <div className="relative border-b border-[var(--color-border)]">
                {drop.cover_url ? (
                    <div className="relative aspect-[21/9] overflow-hidden">
                        <img src={drop.cover_url as string} alt={drop.title} className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-coal)] via-[var(--color-coal)]/30 to-transparent" />

                        {/* Overlay info */}
                        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                            <div className="mx-auto max-w-6xl">
                                <div className="flex items-center gap-2 mb-3">
                                    {store.logo_url
                                        ? <img src={store.logo_url} alt={store.name} className="h-5 w-5 rounded-full object-cover" />
                                        : <div className="h-5 w-5 rounded-full bg-[var(--color-clay)] flex items-center justify-center text-[8px] font-bold text-white">{store.name[0]}</div>
                                    }
                                    <Link href={`/tienda/${store.slug}`} className="label-overline text-[var(--color-clay)] hover:text-[var(--color-cream)] transition-colors">
                                        {store.name}
                                    </Link>
                                    {store.instagram && (
                                        <a href={`https://instagram.com/${store.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer"
                                            className="text-[var(--color-muted-foreground)] hover:text-[var(--color-cream)] transition-colors ml-1">
                                            <Instagram className="h-3.5 w-3.5" />
                                        </a>
                                    )}
                                </div>
                                <h1 className="font-headline text-[clamp(2.5rem,7vw,6rem)] text-[var(--color-cream)] leading-none mb-3">
                                    {drop.title.toUpperCase()}
                                </h1>
                                <div className="flex items-center gap-4 flex-wrap">
                                    <Badge variant="success">{available.length} disponibles</Badge>
                                    {sold.length > 0 && <Badge variant="secondary">{sold.length} vendidos</Badge>}
                                    {drop.expires_at && (
                                        <span className="flex items-center gap-1.5 label-overline text-[var(--color-clay)]">
                                            <Clock className="h-3 w-3" />
                                            Expira {formatRelative(drop.expires_at as string)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="px-5 py-10 md:py-16 mx-auto max-w-6xl">
                        <div className="flex items-center gap-2 mb-4">
                            <Link href={`/tienda/${store.slug}`} className="label-overline text-[var(--color-clay)]">{store.name}</Link>
                        </div>
                        <h1 className="font-headline text-[clamp(3rem,10vw,8rem)] text-[var(--color-cream)] leading-none mb-4">
                            {drop.title.toUpperCase()}
                        </h1>
                        <div className="flex items-center gap-4">
                            <Badge variant="success">{available.length} disponibles</Badge>
                            {sold.length > 0 && <Badge variant="secondary">{sold.length} vendidos</Badge>}
                        </div>
                    </div>
                )}
            </div>

            <main className="mx-auto max-w-6xl px-5 py-10">
                {/* Description */}
                {drop.description && (
                    <div className="mb-10 max-w-xl">
                        <p className="text-[var(--color-muted-foreground)] leading-relaxed">{drop.description}</p>
                    </div>
                )}

                {/* Products section label */}
                <div className="flex items-center gap-4 mb-6">
                    <span className="label-overline">Piezas disponibles</span>
                    <div className="h-px flex-1 bg-[var(--color-border)]" />
                    <span className="label-overline">{available.length} items</span>
                </div>

                {/* Products grid */}
                <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 bg-[var(--color-border)]">
                    {available.map((product) => (
                        <div key={product.id} className="product-card group bg-[var(--color-card)]">
                            {/* Image */}
                            <div className="relative aspect-square overflow-hidden bg-[var(--color-secondary)]">
                                {product.image_urls?.[0] ? (
                                    <img src={product.image_urls[0]} alt={product.name}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                ) : (
                                    <div className="flex h-full items-center justify-center">
                                        <Package className="h-10 w-10 text-[var(--color-border)]" />
                                    </div>
                                )}

                                {/* Tags */}
                                <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                                    {product.size && <Badge variant="clay">{product.size}</Badge>}
                                    {product.condition && (
                                        <Badge variant="secondary">{conditionLabel[product.condition]}</Badge>
                                    )}
                                </div>
                            </div>

                            {/* Info */}
                            <div className="p-4 border-t border-[var(--color-border)]">
                                <h2 className="font-display font-bold text-sm text-[var(--color-cream)] mb-1 line-clamp-1">
                                    {product.name}
                                </h2>
                                {product.brand && (
                                    <p className="label-overline mb-2">{product.brand}</p>
                                )}
                                {product.description && (
                                    <p className="text-xs text-[var(--color-muted-foreground)] mb-3 line-clamp-2">{product.description}</p>
                                )}
                                <div className="flex items-center justify-between mt-3">
                                    <span className="font-headline text-xl text-[var(--color-clay)]">
                                        {formatCRC(product.price)}
                                    </span>
                                    <WhatsAppButton
                                        productId={product.id}
                                        dropId={drop.id}
                                        storeId={store.id}
                                        phone={store.whatsapp}
                                        productName={product.name}
                                        dropTitle={drop.title}
                                        storeName={store.name}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Sold */}
                {sold.length > 0 && (
                    <div className="mt-14">
                        <div className="flex items-center gap-4 mb-4">
                            <span className="label-overline text-[var(--color-muted-foreground)]/60">Vendidos</span>
                            <div className="h-px flex-1 bg-[var(--color-border)]" />
                        </div>
                        <div className="grid grid-cols-2 gap-px sm:grid-cols-4 bg-[var(--color-border)] opacity-40">
                            {sold.map((product) => (
                                <div key={product.id} className="relative bg-[var(--color-card)] p-4">
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="label-overline text-[var(--color-muted-foreground)]">VENDIDO</span>
                                    </div>
                                    <p className="text-xs font-medium truncate opacity-30">{product.name}</p>
                                    <p className="text-xs text-[var(--color-muted-foreground)] opacity-30">{formatCRC(product.price)}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Back to store CTA */}
                <div className="mt-14 border-t border-[var(--color-border)] pt-8 flex items-center justify-between">
                    <div>
                        <p className="label-overline mb-1">Tienda</p>
                        <Link href={`/tienda/${store.slug}`} className="font-headline text-2xl text-[var(--color-cream)] hover:text-[var(--color-clay)] transition-colors flex items-center gap-2">
                            {store.name.toUpperCase()}
                            <ArrowUpRight className="h-5 w-5" />
                        </Link>
                    </div>
                    {store.instagram && (
                        <a href={`https://instagram.com/${store.instagram.replace('@', '')}`}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-2 label-overline text-[var(--color-muted-foreground)] hover:text-[var(--color-clay)] transition-colors">
                            <Instagram className="h-4 w-4" />
                            @{store.instagram.replace('@', '')}
                        </a>
                    )}
                </div>
            </main>
        </div>
    )
}
