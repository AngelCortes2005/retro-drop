import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { formatCRC, formatRelative } from '@/lib/utils'
import { ArrowUpRight, Star, MoveRight } from 'lucide-react'
import type { Metadata } from 'next'
import SizeFilter from '@/app/components/size-filter'
import CursorGlow from '@/app/components/cursor-glow'
import HeroBg from '@/app/components/hero-bg'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Retro Drop — Drops de Ropa Segunda Mano · Costa Rica',
  description: 'Drops exclusivos de tiendas verificadas en CR. Ropa americana, vintage y preloved.',
}

type SP = { size?: string; price_max?: string; brand?: string }

export default async function HomePage({ searchParams }: { searchParams: Promise<SP> }) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: drops } = await supabase
    .from('drops')
    .select(`
      id, title, slug, description, cover_url, featured_until, expires_at, created_at,
      stores!inner(id, name, slug, logo_url, status, city),
      products(id, status, price, size, brand)
    `)
    .eq('status', 'active')
    .eq('stores.status', 'approved')
    .order('featured_until', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(30)

  const filtered = (drops ?? []).filter((drop: any) => {
    const p = drop.products ?? []
    if (params.size && !p.some((x: any) => x.size === params.size)) return false
    if (params.price_max && !p.some((x: any) => x.price <= parseFloat(params.price_max!))) return false
    if (params.brand) {
      const b = params.brand.toLowerCase()
      if (!p.some((x: any) => x.brand?.toLowerCase().includes(b))) return false
    }
    return true
  })

  const featured = filtered.filter(
    (d: any) => d.featured_until && new Date(d.featured_until) > new Date()
  )
  const regular = filtered.filter(
    (d: any) => !d.featured_until || new Date(d.featured_until) <= new Date()
  )

  const totalStores = [...new Set(filtered.map((d: any) => d.stores?.slug))].length
  const edition = `0${new Date().getMonth() + 1}`.slice(-2)

  const ticker = [
    'DROPS EN VIVO', 'SEGUNDA MANO', 'TIENDAS VERIFICADAS', 'PRELOVED',
    'COSTA RICA', 'VINTAGE', 'AMERICANA', 'STREETWEAR', 'THRIFT',
    'LIMITED EDITION', 'CR DROPS',
  ]

  return (
    <>
      <CursorGlow />
      <div className="min-h-screen bg-[var(--color-background)] selection:bg-[var(--color-volt)] selection:text-[var(--color-coal)]">

        {/* ── NAV ── */}
        <nav className="sticky top-0 z-50 bg-[var(--color-background)]/75 backdrop-blur-2xl">
          {/* Volt gradient top line */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-volt)]/40 to-transparent" />
          <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-6 py-3.5">
            {/* Logo */}
            <Link href="/" className="brand-mark mr-4">
              RETRO<span className="volt">&thinsp;DROP</span>
            </Link>

            {/* Edition tag */}
            <span className="hidden sm:inline label">ED.{edition}/{new Date().getFullYear()}</span>

            {/* Center live indicator */}
            <div className="flex-1 flex justify-center">
              {filtered.length > 0 && (
                <div className="hidden md:inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-smoke)] px-3 py-1">
                  <span className="live-dot" style={{ width: 5, height: 5 }} />
                  <span className="label">{filtered.length} drops · {totalStores} tiendas</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Link href="/tiendas" className="label hidden sm:inline hover:text-[var(--color-snow)] transition-colors mr-1">Tiendas</Link>
              <Link href="/login"><Button variant="ghost" size="sm">Entrar</Button></Link>
              <Link href="/registro"><Button variant="volt" size="sm">Abrir tienda →</Button></Link>
            </div>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section className="relative min-h-[92vh] flex flex-col justify-between overflow-hidden border-b border-[var(--color-border)]">
          <HeroBg />

          {/* Giant ghost edition number */}
          <div className="absolute right-0 top-0 pointer-events-none select-none overflow-hidden">
            <span
              className="hero-number ghost-text"
              style={{ fontSize: 'clamp(12rem, 38vw, 42rem)', lineHeight: 0.8, letterSpacing: '-0.03em' }}
            >
              {edition}
            </span>
          </div>

          {/* Top meta bar */}
          <div className="relative z-10 mx-auto max-w-[1400px] w-full px-6 pt-12">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <span className="label volt-text">Edición {edition} · {new Date().toLocaleDateString('es-CR', { month: 'long', year: 'numeric' })}</span>
              <span className="label">CR · Moda Segunda Mano</span>
            </div>
          </div>

          {/* Main content */}
          <div className="relative z-10 mx-auto max-w-[1400px] w-full px-6 pb-4 mt-auto">
            {/* Main headline — two lines with contrast treatment */}
            <div className="mb-8">
              <h1
                className="font-headline leading-none text-[var(--color-snow)] anim-up"
                style={{ fontSize: 'clamp(5rem, 16vw, 15rem)' }}
              >
                ENCUENTRA
              </h1>
              <h1
                className="font-headline leading-none volt-stroke anim-up d2"
                style={{ fontSize: 'clamp(5rem, 16vw, 15rem)' }}
              >
                TU DROP
              </h1>
            </div>

            {/* Bottom row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 border-t border-[var(--color-border)] pt-4 anim-up d3">
              <p className="text-[var(--color-muted-foreground)] text-sm leading-relaxed max-w-sm">
                Drops exclusivos de tiendas verificadas. Ropa americana, vintage y preloved — directo por WhatsApp, sin intermediarios.
              </p>

              <div className="flex items-center gap-4 sm:ml-auto">
                {/* Live stats */}
                {filtered.length > 0 && (
                  <div className="hidden sm:flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-headline text-4xl volt-glow leading-none">{filtered.length}</p>
                      <p className="label mt-0.5">drops</p>
                    </div>
                    {totalStores > 0 && (
                      <>
                        <div className="h-10 w-px bg-[var(--color-border)]" />
                        <div className="text-right">
                          <p className="font-headline text-4xl text-[var(--color-snow)] leading-none">{totalStores}</p>
                          <p className="label mt-0.5">tiendas</p>
                        </div>
                      </>
                    )}
                    <div className="h-10 w-px bg-[var(--color-border)]" />
                  </div>
                )}
                <Link href="#drops">
                  <Button size="lg">
                    Ver drops <MoveRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Scroll hint */}
          <div className="relative z-10 mx-auto max-w-[1400px] w-full px-6 py-4 flex items-center justify-between anim-in d5">
            <span className="label">↓ Scroll</span>
            <span className="label">RETRODROP/{new Date().getFullYear()}</span>
          </div>
        </section>

        {/* ── TICKER ── */}
        <div className="ticker bg-[var(--color-smoke)] border-b border-[var(--color-border)] py-3">
          <div className="ticker-inner select-none">
            {[...ticker, ...ticker, ...ticker].map((item, i) => (
              <span key={i} className="label mx-6 text-[var(--color-muted-foreground)]/70">
                {item}
                <span className="mx-6 text-[var(--color-volt)]/50">◆</span>
              </span>
            ))}
          </div>
        </div>

        {/* ── FILTERS BAR ── */}
        <div className="sticky top-[49px] z-40 bg-[var(--color-background)]/80 backdrop-blur-xl border-b border-[var(--color-border)]">
          <div className="mx-auto max-w-[1400px] px-6 py-2.5 flex items-center gap-3 flex-wrap">
            <span className="label">Filtrar</span>
            <span className="text-[var(--color-border)]">/</span>
            <SizeFilter currentSize={params.size} />
            {(params.size || params.price_max || params.brand) && (
              <Link href="/"><button className="label volt-text hover:opacity-70 transition-opacity">✕ reset</button></Link>
            )}
            <span className="label ml-auto">{filtered.length} resultados</span>
          </div>
        </div>

        {/* ── MAIN CONTENT ── */}
        <main id="drops" className="mx-auto max-w-[1400px] px-6 py-10">

          {/* ─ Featured section ─ */}
          {featured.length > 0 && (
            <section className="mb-14">
              <div className="section-label">
                <span className="live-dot" />
                <span className="label volt-text">Destacados</span>
                <span className="section-label-count">{String(featured.length).padStart(2, '0')}</span>
              </div>

              {/* Hero card — full width */}
              <BigDropCard drop={featured[0]} />

              {/* Rest featured — 3 col */}
              {featured.length > 1 && (
                <div className="mt-px grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--color-border)]">
                  {featured.slice(1).map((d: any) => (
                    <DropCard key={d.id} drop={d} featured />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ─ All drops ─ */}
          {regular.length > 0 && (
            <section>
              {featured.length > 0 && (
                <div className="section-label mb-8">
                  <span className="label text-[var(--color-muted-foreground)]">Todos los drops</span>
                  <span className="section-label-count">{String(regular.length).padStart(2, '0')}</span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-[var(--color-border)]">
                {regular.map((d: any) => <DropCard key={d.id} drop={d} />)}
              </div>
            </section>
          )}

          {/* ─ Empty ─ */}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-40 text-center select-none">
              <div className="relative mb-4">
                <span className="font-headline ghost-text leading-none" style={{ fontSize: '12rem' }}>00</span>
                <span className="absolute inset-0 flex items-center justify-center font-headline text-2xl text-[var(--color-muted-foreground)]">
                  vacío
                </span>
              </div>
              <p className="label mb-8 max-w-xs text-center leading-relaxed">
                Sin drops activos en este momento.
              </p>
              <Link href="/registro"><Button variant="volt">Publicar mi tienda</Button></Link>
            </div>
          )}
        </main>

        {/* ── FOOTER ── */}
        <footer className="border-t border-[var(--color-border)] mt-8 bg-[var(--color-smoke)]">
          <div className="mx-auto max-w-[1400px] px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <span className="brand-mark text-base">RETRO<span className="volt">&thinsp;DROP</span></span>
                <span className="label">Costa Rica · {new Date().getFullYear()}</span>
              </div>
              <div className="flex items-center gap-6">
                <Link href="/tiendas" className="label link-u hover:text-[var(--color-snow)] transition-colors">Tiendas</Link>
                <Link href="/registro" className="label link-u hover:text-[var(--color-snow)] transition-colors">Abrir tienda</Link>
                <Link href="/login" className="label link-u hover:text-[var(--color-snow)] transition-colors">Entrar</Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}

/* ─── Big hero drop card (21:9 full width) ────────────────────────────── */
function BigDropCard({ drop }: { drop: any }) {
  const store = drop.stores as any
  const products = drop.products ?? []
  const available = products.filter((p: any) => p.status === 'available').length
  const minPrice = products.length > 0 ? Math.min(...products.map((p: any) => p.price)) : null

  return (
    <Link href={`/tienda/${store?.slug}/${drop.slug}`} className="drop-card group block">
      <div className="relative overflow-hidden" style={{ aspectRatio: '21/9' }}>
        {drop.cover_url
          ? <img src={drop.cover_url} alt={drop.title} className="drop-img" />
          : (
            <div className="flex h-full items-center justify-center bg-[var(--color-smoke)]">
              <span className="font-headline ghost-text" style={{ fontSize: 'clamp(8rem,22vw,20rem)' }}>
                {drop.title.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        {/* Gradient left */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(105deg, rgba(5,5,5,0.97) 0%, rgba(5,5,5,0.65) 38%, rgba(5,5,5,0.1) 65%, transparent 100%)' }} />

        <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
          {/* Store */}
          <div className="store-tag mb-3">
            {store?.logo_url
              ? <img src={store.logo_url} alt={store.name} className="h-5 w-5 rounded-full object-cover" />
              : <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-volt)] text-[var(--color-coal)] font-bold text-[8px]">{store?.name?.charAt(0)}</span>}
            {store?.name}
            {store?.city && <span className="text-[var(--color-muted-foreground)]">· {store.city}</span>}
          </div>

          {/* Title */}
          <h2 className="font-headline text-[var(--color-snow)] leading-none mb-4"
            style={{ fontSize: 'clamp(3rem, 8vw, 7rem)' }}>
            {drop.title.toUpperCase()}
          </h2>

          {/* Meta */}
          <div className="flex items-center gap-4 flex-wrap">
            {available > 0 && (
              <span className="status-pill status-active">
                <span className="live-dot" style={{ width: 5, height: 5 }} />
                {available} piezas
              </span>
            )}
            {minPrice !== null && (
              <span className="price-tag text-2xl volt-glow">desde {formatCRC(minPrice)}</span>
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

/* ─── Grid drop card (3:4) ────────────────────────────────────────────── */
function DropCard({ drop, featured = false }: { drop: any; featured?: boolean }) {
  const store = drop.stores as any
  const products = drop.products ?? []
  const available = products.filter((p: any) => p.status === 'available').length
  const minPrice = products.length > 0 ? Math.min(...products.map((p: any) => p.price)) : null

  return (
    <Link href={`/tienda/${store?.slug}/${drop.slug}`} className="drop-card group block">
      {/* Image */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '3/4' }}>
        {drop.cover_url
          ? <img src={drop.cover_url} alt={drop.title} className="drop-img" />
          : (
            <div className="flex h-full items-center justify-center bg-[var(--color-smoke)]">
              <span className="font-headline ghost-text" style={{ fontSize: 'clamp(5rem,14vw,10rem)' }}>
                {drop.title.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        {/* Bottom gradient */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(5,5,5,0.95) 0%, rgba(5,5,5,0.25) 40%, transparent 70%)' }} />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {featured && (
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

        {/* Arrow hover */}
        <div className="absolute top-3 right-3 transform translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
          <div className="w-8 h-8 rounded-full bg-[var(--color-snow)] flex items-center justify-center shadow-lg">
            <ArrowUpRight className="h-4 w-4 text-[var(--color-coal)]" />
          </div>
        </div>

        {/* Bottom info overlay */}
        <div className="absolute bottom-0 inset-x-0 p-3">
          <div className="store-tag mb-0.5">
            {store?.logo_url
              ? <img src={store.logo_url} alt={store.name} className="h-3.5 w-3.5 rounded-full object-cover" />
              : (
                <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--color-volt)] text-[var(--color-coal)] font-bold" style={{ fontSize: 6 }}>
                  {store?.name?.charAt(0)}
                </span>
              )}
            {store?.name}
          </div>
          <p className="text-sm font-semibold text-[var(--color-snow)] line-clamp-1 leading-tight">{drop.title}</p>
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
