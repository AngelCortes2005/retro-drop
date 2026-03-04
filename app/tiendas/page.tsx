import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ArrowUpRight, Store, Star, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import { Button } from '@/components/ui/button'

export const revalidate = 60

export const metadata: Metadata = {
    title: 'Tiendas — Retro Drop CR',
    description: 'Explora todas las tiendas verificadas de segunda mano en Costa Rica en Retro Drop.',
}

export default async function TiendasPage() {
    const supabase = await createClient()

    const { data: stores } = await supabase
        .from('stores')
        .select(`
            id, name, slug, description, logo_url, city, plan, created_at,
            drops(count),
            products:drops(products(count))
        `)
        .eq('status', 'approved')
        .order('plan', { ascending: false })
        .order('created_at', { ascending: false })

    // Simpler query for counts
    const { data: storesData } = await supabase
        .from('stores')
        .select('id, name, slug, description, logo_url, city, plan, created_at')
        .eq('status', 'approved')
        .order('plan', { ascending: false })
        .order('created_at', { ascending: false })

    // Get drop counts per store
    const { data: dropCounts } = await supabase
        .from('drops')
        .select('store_id')
        .eq('status', 'active')

    const countMap: Record<string, number> = {}
        ; (dropCounts ?? []).forEach((d: any) => {
            countMap[d.store_id] = (countMap[d.store_id] ?? 0) + 1
        })

    const storeList = storesData ?? []
    const premiumStores = storeList.filter((s: any) => s.plan === 'premium')
    const freeStores = storeList.filter((s: any) => s.plan !== 'premium')

    return (
        <div className="min-h-screen bg-[var(--color-background)] selection:bg-[var(--color-volt)] selection:text-[var(--color-coal)]">

            {/* NAV */}
            <nav className="sticky top-0 z-50 bg-[var(--color-background)]/80 backdrop-blur-2xl border-b border-[var(--color-border)]">
                <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-volt)]/40 to-transparent" />
                <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3.5">
                    <Link href="/" className="brand-mark">RETRO<span className="volt">&thinsp;DROP</span></Link>
                    <div className="flex items-center gap-4">
                        <Link href="/" className="label hover:text-[var(--color-snow)] transition-colors">← Drops</Link>
                    </div>
                </div>
            </nav>

            {/* HEADER */}
            <section className="border-b border-[var(--color-border)] relative overflow-hidden">
                <div className="absolute right-0 top-0 pointer-events-none select-none overflow-hidden opacity-30">
                    <span className="font-headline ghost-text" style={{ fontSize: '18rem', lineHeight: 0.8, display: 'block' }}>ST</span>
                </div>
                <div className="mx-auto max-w-[1400px] px-6 py-16 relative z-10">
                    <p className="label volt-text mb-3">Directorio · Costa Rica</p>
                    <h1 className="font-headline text-[clamp(4rem,12vw,9rem)] text-[var(--color-snow)] leading-none mb-4">
                        TIENDAS
                    </h1>
                    <div className="flex items-center gap-4">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-smoke)] px-3 py-1">
                            <span className="live-dot" style={{ width: 5, height: 5 }} />
                            <span className="label">{storeList.length} tiendas verificadas</span>
                        </div>
                    </div>
                </div>
            </section>

            <main className="mx-auto max-w-[1400px] px-6 py-10">

                {/* PREMIUM STORES */}
                {premiumStores.length > 0 && (
                    <section className="mb-12">
                        <div className="section-label">
                            <Star className="h-3 w-3 text-[var(--color-volt)]" fill="currentColor" />
                            <span className="label volt-text">Premium</span>
                            <span className="section-label-count">{String(premiumStores.length).padStart(2, '0')}</span>
                        </div>

                        {/* Featured: first premium store — wide card */}
                        {premiumStores.length > 0 && (
                            <Link href={`/tienda/${premiumStores[0].slug}`}
                                className="drop-card group block mb-px">
                                <div className="relative min-h-[220px] flex items-center p-8 md:p-12 overflow-hidden bg-[var(--color-card)]">
                                    {/* Volt bg orb */}
                                    <div className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none"
                                        style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.06) 0%, transparent 70%)', filter: 'blur(60px)', transform: 'translate(30%, -30%)' }} />

                                    {/* Logo */}
                                    <div className="shrink-0 mr-8">
                                        {premiumStores[0].logo_url
                                            ? <img src={premiumStores[0].logo_url} alt={premiumStores[0].name}
                                                className="h-24 w-24 rounded-full object-cover border-2 border-[var(--color-volt)]/30" />
                                            : (
                                                <div className="h-24 w-24 rounded-full bg-[var(--color-volt)] flex items-center justify-center">
                                                    <span className="font-headline text-4xl text-[var(--color-coal)]">{premiumStores[0].name.charAt(0)}</span>
                                                </div>
                                            )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="status-pill status-active"><Star className="h-2.5 w-2.5" fill="currentColor" />Premium</span>
                                            {premiumStores[0].city && (
                                                <span className="label flex items-center gap-1"><MapPin className="h-2.5 w-2.5" />{premiumStores[0].city}</span>
                                            )}
                                        </div>
                                        <h2 className="font-headline text-[clamp(2rem,6vw,4.5rem)] text-[var(--color-snow)] leading-none mb-2">
                                            {premiumStores[0].name.toUpperCase()}
                                        </h2>
                                        {premiumStores[0].description && (
                                            <p className="text-sm text-[var(--color-muted-foreground)] line-clamp-2 max-w-xl">{premiumStores[0].description}</p>
                                        )}
                                    </div>

                                    {/* Right: drops count + arrow */}
                                    <div className="shrink-0 flex flex-col items-end gap-3 ml-6">
                                        <div className="text-right">
                                            <p className="font-headline text-4xl volt-glow">{countMap[premiumStores[0].id] ?? 0}</p>
                                            <p className="label">drops activos</p>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-[var(--color-snow)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                                            <ArrowUpRight className="h-4 w-4 text-[var(--color-coal)]" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        )}

                        {/* Rest of premium in 3 col */}
                        {premiumStores.length > 1 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--color-border)] mt-px">
                                {premiumStores.slice(1).map((store: any) => (
                                    <StoreCard key={store.id} store={store} dropCount={countMap[store.id] ?? 0} />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* FREE STORES */}
                {freeStores.length > 0 && (
                    <section>
                        {premiumStores.length > 0 && (
                            <div className="section-label mb-6">
                                <Store className="h-3 w-3 text-[var(--color-muted-foreground)]" />
                                <span className="label">Todas las tiendas</span>
                                <span className="section-label-count">{String(freeStores.length).padStart(2, '0')}</span>
                            </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-[var(--color-border)]">
                            {freeStores.map((store: any) => (
                                <StoreCard key={store.id} store={store} dropCount={countMap[store.id] ?? 0} />
                            ))}
                        </div>
                    </section>
                )}

                {storeList.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-40 text-center">
                        <span className="font-headline ghost-text" style={{ fontSize: '8rem', lineHeight: 1 }}>00</span>
                        <p className="label mt-4 mb-8">Sin tiendas verificadas aún</p>
                        <Link href="/registro"><Button variant="volt">Registrar tienda</Button></Link>
                    </div>
                )}
            </main>

            <footer className="border-t border-[var(--color-border)] bg-[var(--color-smoke)] mt-8">
                <div className="mx-auto max-w-[1400px] px-6 py-5 flex items-center justify-between">
                    <Link href="/" className="brand-mark text-sm">RETRO<span className="volt">&thinsp;DROP</span></Link>
                    <Link href="/registro" className="label link-u hover:text-[var(--color-snow)] transition-colors">Abrir tienda</Link>
                </div>
            </footer>
        </div>
    )
}

function StoreCard({ store, dropCount }: { store: any; dropCount: number }) {
    return (
        <Link href={`/tienda/${store.slug}`} className="drop-card group block bg-[var(--color-card)]">
            <div className="p-5 flex flex-col h-full min-h-[200px]">
                {/* Top row: logo + badges */}
                <div className="flex items-start justify-between mb-4">
                    <div>
                        {store.logo_url
                            ? <img src={store.logo_url} alt={store.name} className="h-12 w-12 rounded-full object-cover border border-[var(--color-border)]" />
                            : (
                                <div className="h-12 w-12 rounded-full bg-[var(--color-volt)] flex items-center justify-center">
                                    <span className="font-headline text-xl text-[var(--color-coal)]">{store.name.charAt(0)}</span>
                                </div>
                            )}
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                        {store.plan === 'premium' && (
                            <span className="status-pill status-active"><Star className="h-2.5 w-2.5" fill="currentColor" />Premium</span>
                        )}
                        {store.city && (
                            <span className="label flex items-center gap-1"><MapPin className="h-2.5 w-2.5" />{store.city}</span>
                        )}
                    </div>
                </div>

                {/* Name */}
                <h3 className="font-headline text-2xl text-[var(--color-snow)] leading-none mb-1">
                    {store.name.toUpperCase()}
                </h3>

                {/* Description */}
                {store.description && (
                    <p className="text-xs text-[var(--color-muted-foreground)] line-clamp-2 leading-relaxed mb-3 flex-1">
                        {store.description}
                    </p>
                )}

                {/* Bottom: drops + arrow */}
                <div className="flex items-center justify-between mt-auto pt-3 border-t border-[var(--color-border)]">
                    <div>
                        <span className="font-headline text-xl volt-text leading-none">{dropCount}</span>
                        <span className="label ml-1">drops activos</span>
                    </div>
                    <div className="w-7 h-7 rounded-full bg-[var(--color-snow)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-1 group-hover:translate-x-0">
                        <ArrowUpRight className="h-3.5 w-3.5 text-[var(--color-coal)]" />
                    </div>
                </div>
            </div>
        </Link>
    )
}
