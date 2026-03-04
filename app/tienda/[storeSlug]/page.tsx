import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { formatCRC, formatDate, formatRelative } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowUpRight, Instagram, Star, MapPin, Clock, ChevronLeft } from 'lucide-react'
import type { Metadata } from 'next'
import CursorGlow from '@/app/components/cursor-glow'

type Props = { params: Promise<{ storeSlug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { storeSlug } = await params
    const supabase = await createClient()
    const { data: store } = await supabase
        .from('stores')
        .select('name, description, logo_url')
        .eq('slug', storeSlug)
        .eq('status', 'approved')
        .single()

    if (!store) return { title: 'Tienda no encontrada' }
    const s = store as any
    return {
        title: `${s.name} — Retro Drop CR`,
        description: s.description ?? `Drops de ropa segunda mano de ${s.name}`,
        openGraph: { images: s.logo_url ? [s.logo_url] : [] },
    }
}

export default async function StoreProfilePage({ params }: Props) {
    const { storeSlug } = await params
    const supabase = await createClient()

    const { data: store } = await supabase
        .from('stores')
        .select('id, name, slug, description, logo_url, whatsapp, instagram, city, plan, status, created_at')
        .eq('slug', storeSlug)
        .eq('status', 'approved')
        .single()

    if (!store) notFound()
    const s = store as any

    const { data: drops } = await supabase
        .from('drops')
        .select('id, title, slug, description, cover_url, expires_at, featured_until, created_at, products(id, status, price)')
        .eq('store_id', s.id)
        .eq('status', 'active')
        .order('featured_until', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false })

    const { data: finishedDrops } = await supabase
        .from('drops')
        .select('id, title, slug, created_at')
        .eq('store_id', s.id)
        .eq('status', 'finished')
        .order('created_at', { ascending: false })
        .limit(6)

    const activeDrops = drops ?? []
    const totalAvailable = activeDrops.reduce((a: number, d: any) =>
        a + (d.products ?? []).filter((p: any) => p.status === 'available').length, 0)
    const totalSold = activeDrops.reduce((a: number, d: any) =>
        a + (d.products ?? []).filter((p: any) => p.status === 'sold').length, 0)

    return (
        <>
            <CursorGlow />
            <div className="min-h-screen bg-[var(--color-background)] selection:bg-[var(--color-volt)] selection:text-[var(--color-coal)]">

                {/* NAV */}
                <nav className="sticky top-0 z-50 bg-[var(--color-background)]/80 backdrop-blur-2xl border-b border-[var(--color-border)]">
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-volt)]/40 to-transparent" />
                    <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3.5">
                        <Link href="/" className="brand-mark">RETRO<span className="volt">&thinsp;DROP</span></Link>
                        <div className="flex items-center gap-4">
                            <Link href="/tiendas" className="label flex items-center gap-1 hover:text-[var(--color-snow)] transition-colors">
                                <ChevronLeft className="h-3 w-3" /> Tiendas
                            </Link>
                            <Link href="/" className="label hover:text-[var(--color-snow)] transition-colors">Drops</Link>
                        </div>
                    </div>
                </nav>

                {/* STORE HEADER — full bleed */}
                <header className="relative overflow-hidden border-b border-[var(--color-border)]">
                    {/* Background orb */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div style={{
                            position: 'absolute', width: '60vw', height: '60vw', top: '-20%', right: '-10%',
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(163,230,53,0.06) 0%, transparent 70%)',
                            filter: 'blur(80px)',
                            animation: 'orb-a 20s ease-in-out infinite',
                        }} />
                    </div>

                    <div className="relative z-10 mx-auto max-w-[1400px] px-6 py-14">
                        <div className="flex flex-col md:flex-row items-start md:items-end gap-8">

                            {/* Logo — big circle */}
                            <div className="shrink-0">
                                {s.logo_url ? (
                                    <div className="relative">
                                        <img src={s.logo_url} alt={s.name}
                                            className="h-28 w-28 rounded-full object-cover border-2 border-[var(--color-volt)]/25" />
                                        {s.plan === 'premium' && (
                                            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--color-volt)] flex items-center justify-center border-2 border-[var(--color-background)]">
                                                <Star className="h-3.5 w-3.5 text-[var(--color-coal)]" fill="currentColor" />
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="relative h-28 w-28 rounded-full bg-[var(--color-volt)] flex items-center justify-center">
                                        <span className="font-headline text-5xl text-[var(--color-coal)]">{s.name.charAt(0)}</span>
                                        {s.plan === 'premium' && (
                                            <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--color-snow)] flex items-center justify-center border-2 border-[var(--color-background)]">
                                                <Star className="h-3.5 w-3.5 text-[var(--color-coal)]" fill="currentColor" />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                {/* Meta tags */}
                                <div className="flex items-center gap-3 flex-wrap mb-2">
                                    {s.plan === 'premium' && (
                                        <span className="status-pill status-active">
                                            <Star className="h-2.5 w-2.5" fill="currentColor" />Premium
                                        </span>
                                    )}
                                    {s.city && (
                                        <span className="label flex items-center gap-1">
                                            <MapPin className="h-2.5 w-2.5" />{s.city}
                                        </span>
                                    )}
                                    <span className="label">Miembro desde {formatDate(s.created_at)}</span>
                                </div>

                                {/* Store name */}
                                <h1 className="font-headline leading-none text-[var(--color-snow)] mb-3"
                                    style={{ fontSize: 'clamp(3rem, 9vw, 7.5rem)' }}>
                                    {s.name.toUpperCase()}
                                </h1>

                                {s.description && (
                                    <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed max-w-xl mb-4">
                                        {s.description}
                                    </p>
                                )}

                                {/* Social + CTA */}
                                <div className="flex items-center gap-3 flex-wrap">
                                    {s.instagram && (
                                        <a href={`https://instagram.com/${s.instagram.replace('@', '')}`}
                                            target="_blank" rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-smoke)] px-3 py-1.5 label hover:border-[rgba(163,230,53,0.3)] hover:text-[var(--color-snow)] transition-all">
                                            <Instagram className="h-3 w-3" />
                                            {s.instagram.startsWith('@') ? s.instagram : `@${s.instagram}`}
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Right: Stats */}
                            <div className="flex items-end gap-6 shrink-0 border-l border-[var(--color-border)] pl-6 self-center">
                                <div className="text-right">
                                    <p className="font-headline text-4xl leading-none mb-0.5"
                                        style={{ color: activeDrops.length > 0 ? 'var(--color-volt)' : 'var(--color-muted-foreground)' }}>
                                        {activeDrops.length}
                                    </p>
                                    <p className="label">drops activos</p>
                                </div>
                                {totalAvailable > 0 && (
                                    <>
                                        <div className="h-8 w-px bg-[var(--color-border)]" />
                                        <div className="text-right">
                                            <p className="font-headline text-4xl text-[var(--color-snow)] leading-none mb-0.5">{totalAvailable}</p>
                                            <p className="label">piezas</p>
                                        </div>
                                    </>
                                )}
                                {totalSold > 0 && (
                                    <>
                                        <div className="h-8 w-px bg-[var(--color-border)]" />
                                        <div className="text-right">
                                            <p className="font-headline text-4xl text-[var(--color-muted-foreground)] leading-none mb-0.5">{totalSold}</p>
                                            <p className="label">vendidas</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* MAIN */}
                <main className="mx-auto max-w-[1400px] px-6 py-10">

                    {activeDrops.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-40 text-center">
                            <span className="font-headline ghost-text" style={{ fontSize: '8rem', lineHeight: 1 }}>00</span>
                            <p className="label mt-4 mb-2">Sin drops activos</p>
                            <p className="text-sm text-[var(--color-muted-foreground)] max-w-xs">Esta tienda no tiene drops activos en este momento.</p>
                        </div>
                    ) : (
                        <section>
                            <div className="section-label">
                                <span className="live-dot" />
                                <span className="label volt-text">Drops activos</span>
                                <span className="section-label-count">{String(activeDrops.length).padStart(2, '0')}</span>
                            </div>

                            {/* First drop — wide hero */}
                            {activeDrops.length > 0 && (
                                <div className="mb-px">
                                    <StoreHeroDropCard drop={activeDrops[0]} storeSlug={s.slug} />
                                </div>
                            )}

                            {/* Rest — grid */}
                            {activeDrops.length > 1 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--color-border)] mt-px">
                                    {activeDrops.slice(1).map((drop: any) => (
                                        <StoreDropCard key={drop.id} drop={drop} storeSlug={s.slug} />
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {/* Past drops */}
                    {finishedDrops && finishedDrops.length > 0 && (
                        <section className="mt-14">
                            <div className="section-label">
                                <span className="label text-[var(--color-muted-foreground)]/60">Drops anteriores</span>
                                <span className="section-label-count" style={{ opacity: 0.4 }}>{String(finishedDrops.length).padStart(2, '0')}</span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-[var(--color-border)] opacity-40">
                                {finishedDrops.map((drop: any) => (
                                    <div key={drop.id} className="bg-[var(--color-card)] p-4">
                                        <p className="text-xs font-semibold text-[var(--color-snow)] truncate mb-1">{drop.title}</p>
                                        <p className="label">{formatDate(drop.created_at)}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </main>

                {/* FOOTER */}
                <footer className="border-t border-[var(--color-border)] bg-[var(--color-smoke)] mt-8">
                    <div className="mx-auto max-w-[1400px] px-6 py-5 flex items-center justify-between">
                        <Link href="/" className="brand-mark text-sm">RETRO<span className="volt">&thinsp;DROP</span></Link>
                        <div className="flex items-center gap-6">
                            <Link href="/tiendas" className="label link-u hover:text-[var(--color-snow)] transition-colors">Todas las tiendas</Link>
                            <Link href="/" className="label link-u hover:text-[var(--color-snow)] transition-colors">Drops</Link>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    )
}

/* ─── Wide Hero Drop Card ─────────────────────────────────────────────── */
function StoreHeroDropCard({ drop, storeSlug }: { drop: any; storeSlug: string }) {
    const products = drop.products ?? []
    const available = products.filter((p: any) => p.status === 'available').length
    const minPrice = products.length > 0 ? Math.min(...products.map((p: any) => p.price)) : null
    const isFeatured = drop.featured_until && new Date(drop.featured_until) > new Date()

    return (
        <Link href={`/tienda/${storeSlug}/${drop.slug}`} className="drop-card group block">
            <div className="relative overflow-hidden" style={{ aspectRatio: '21/9' }}>
                {drop.cover_url
                    ? <img src={drop.cover_url} alt={drop.title} className="drop-img" />
                    : (
                        <div className="flex h-full items-center justify-center bg-[var(--color-smoke)]">
                            <span className="font-headline ghost-text" style={{ fontSize: 'clamp(8rem,22vw,18rem)' }}>
                                {drop.title.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(105deg, rgba(5,5,5,0.95) 0%, rgba(5,5,5,0.6) 40%, transparent 75%)' }} />

                <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
                    {isFeatured && (
                        <span className="status-pill mb-3" style={{ background: 'rgba(163,230,53,0.1)', color: 'var(--color-volt)', border: '1px solid rgba(163,230,53,0.25)', alignSelf: 'flex-start' }}>
                            <Star className="h-2.5 w-2.5" fill="currentColor" />Destacado
                        </span>
                    )}
                    <h2 className="font-headline text-[var(--color-snow)] leading-none mb-3" style={{ fontSize: 'clamp(2.5rem,7vw,6rem)' }}>
                        {drop.title.toUpperCase()}
                    </h2>
                    {drop.description && (
                        <p className="text-sm text-[var(--color-muted-foreground)] mb-3 max-w-md line-clamp-2">{drop.description}</p>
                    )}
                    <div className="flex items-center gap-4 flex-wrap">
                        {available > 0 && (
                            <span className="status-pill status-active"><span className="live-dot" style={{ width: 5, height: 5 }} />{available} piezas</span>
                        )}
                        {minPrice !== null && (
                            <span className="price-tag text-2xl volt-glow">desde {formatCRC(minPrice)}</span>
                        )}
                        {drop.expires_at && (
                            <span className="label flex items-center gap-1 text-[var(--color-muted-foreground)]">
                                <Clock className="h-2.5 w-2.5" />Expira {formatRelative(drop.expires_at)}
                            </span>
                        )}
                        <div className="ml-auto flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <span className="label text-[var(--color-snow)]">Ver drop</span>
                            <div className="w-8 h-8 rounded-full bg-[var(--color-snow)] flex items-center justify-center">
                                <ArrowUpRight className="h-4 w-4 text-[var(--color-coal)]" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    )
}

/* ─── Grid Drop Card ──────────────────────────────────────────────────── */
function StoreDropCard({ drop, storeSlug }: { drop: any; storeSlug: string }) {
    const products = drop.products ?? []
    const available = products.filter((p: any) => p.status === 'available').length
    const minPrice = products.length > 0 ? Math.min(...products.map((p: any) => p.price)) : null
    const isFeatured = drop.featured_until && new Date(drop.featured_until) > new Date()

    return (
        <Link href={`/tienda/${storeSlug}/${drop.slug}`} className="drop-card group block bg-[var(--color-card)]">
            <div className="relative overflow-hidden" style={{ aspectRatio: '3/4' }}>
                {drop.cover_url
                    ? <img src={drop.cover_url} alt={drop.title} className="drop-img" />
                    : (
                        <div className="flex h-full items-center justify-center bg-[var(--color-smoke)]">
                            <span className="font-headline ghost-text" style={{ fontSize: 'clamp(5rem,12vw,8rem)' }}>
                                {drop.title.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(5,5,5,0.95) 0%, rgba(5,5,5,0.2) 40%, transparent 70%)' }} />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {isFeatured && (
                        <span className="status-pill" style={{ background: 'rgba(163,230,53,0.1)', color: 'var(--color-volt)', border: '1px solid rgba(163,230,53,0.25)' }}>
                            <Star className="h-2.5 w-2.5" fill="currentColor" />DEST
                        </span>
                    )}
                    {available > 0 && (
                        <span className="status-pill status-active">
                            <span className="live-dot" style={{ width: 4, height: 4 }} />{available}p
                        </span>
                    )}
                </div>

                {/* Arrow */}
                <div className="absolute top-3 right-3 translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="w-8 h-8 rounded-full bg-[var(--color-snow)] flex items-center justify-center shadow-lg">
                        <ArrowUpRight className="h-4 w-4 text-[var(--color-coal)]" />
                    </div>
                </div>

                {/* Title bottom */}
                <div className="absolute bottom-0 inset-x-0 p-3">
                    <p className="text-sm font-semibold text-[var(--color-snow)] line-clamp-1">{drop.title}</p>
                </div>
            </div>

            {/* Info bar */}
            <div className="flex items-center justify-between px-3 py-2.5 border-t border-[var(--color-border)]">
                {minPrice !== null
                    ? <span className="price-tag text-lg">{formatCRC(minPrice)}</span>
                    : <span className="label">—</span>}
                <span className="label">{formatRelative(drop.created_at)}</span>
            </div>
        </Link>
    )
}
