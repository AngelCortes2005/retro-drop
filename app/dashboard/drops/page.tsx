import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Package, Clock, CheckCircle2, Archive, Star } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import DropsActions from './drops-actions'

export default async function DropsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: store } = await supabase
        .from('stores')
        .select('id, plan')
        .eq('user_id', user.id)
        .single()

    if (!store) redirect('/registro')

    const s = store as any

    const { data: drops } = await supabase
        .from('drops')
        .select('id, title, slug, status, scheduled_at, expires_at, featured_until, created_at')
        .eq('store_id', s.id)
        .order('created_at', { ascending: false })

    const activeCount = (drops ?? []).filter((d: any) => ['active', 'scheduled'].includes(d.status)).length

    return (
        <div className="p-6 md:p-8">
            {/* Header */}
            <div className="mb-8 flex items-start justify-between">
                <div>
                    <p className="label-overline text-[var(--color-clay)] mb-1">Dashboard</p>
                    <h1 className="font-headline text-4xl text-[var(--color-cream)]">MIS DROPS</h1>
                    <p className="text-xs text-[var(--color-muted-foreground)] mt-1">
                        {s.plan === 'free'
                            ? `${activeCount}/1 drops activos · Plan Free`
                            : `${activeCount} drops activos · Plan Premium`}
                    </p>
                </div>
                <Link href="/dashboard/drops/new">
                    <Button size="sm">
                        <Plus className="h-3.5 w-3.5" />
                        Nuevo drop
                    </Button>
                </Link>
            </div>

            {(!drops || drops.length === 0) ? (
                <div className="flex flex-col items-center justify-center py-28 text-center border border-dashed border-[var(--color-border)]">
                    <p className="font-headline text-5xl text-[var(--color-border)] mb-4">0 DROPS</p>
                    <p className="text-sm text-[var(--color-muted-foreground)] mb-6">
                        Crea tu primer drop para empezar a vender.
                    </p>
                    <Link href="/dashboard/drops/new">
                        <Button>
                            <Plus className="h-3.5 w-3.5" />
                            Crear primer drop
                        </Button>
                    </Link>
                </div>
            ) : (
                <div>
                    {/* Table header */}
                    <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-4 py-2 border-b border-[var(--color-border)] mb-1">
                        <span className="label-overline">Drop</span>
                        <span className="label-overline hidden sm:block">Estado</span>
                        <span className="label-overline hidden md:block">Creado</span>
                        <span className="label-overline">Acciones</span>
                    </div>

                    {/* Drop rows */}
                    <div className="divide-y divide-[var(--color-border)]">
                        {(drops ?? []).map((drop: any) => (
                            <div key={drop.id}
                                className="grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center px-4 py-3.5 hover:bg-[var(--color-secondary)] transition-colors group">

                                {/* Title + featured */}
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className="font-display font-bold text-sm text-[var(--color-cream)] truncate">
                                            {drop.title}
                                        </span>
                                        {drop.featured_until && new Date(drop.featured_until) > new Date() && (
                                            <Star className="h-3 w-3 text-[var(--color-clay)] shrink-0" fill="currentColor" />
                                        )}
                                    </div>
                                    {drop.expires_at && (
                                        <span className="flex items-center gap-1 label-overline text-[var(--color-clay)]">
                                            <Clock className="h-2.5 w-2.5" />
                                            Expira {formatDate(drop.expires_at)}
                                        </span>
                                    )}
                                </div>

                                {/* Status */}
                                <div className="hidden sm:block shrink-0">
                                    <span className={`status-${drop.status}`}>
                                        {drop.status === 'active' ? 'Activo'
                                            : drop.status === 'draft' ? 'Borrador'
                                                : drop.status === 'scheduled' ? 'Programado'
                                                    : 'Finalizado'}
                                    </span>
                                </div>

                                {/* Date */}
                                <div className="hidden md:block shrink-0">
                                    <span className="label-overline">{formatDate(drop.created_at)}</span>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 shrink-0">
                                    <Link href={`/dashboard/productos/${drop.id}`}>
                                        <Button variant="ghost" size="sm" className="hidden sm:flex">Productos</Button>
                                    </Link>
                                    <DropsActions drop={drop} />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Plan note */}
                    {s.plan === 'free' && activeCount >= 1 && (
                        <div className="mt-6 border border-[var(--color-clay)]/20 bg-[var(--color-clay)]/5 p-4 flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold text-[var(--color-clay)] uppercase tracking-widest mb-0.5">Plan Free</p>
                                <p className="text-xs text-[var(--color-muted-foreground)]">
                                    Tienes 1 drop activo — el máximo del plan Free. Pasa a Premium para drops ilimitados.
                                </p>
                            </div>
                            <Link href="/dashboard/cuenta">
                                <Button variant="clay" size="sm" className="shrink-0">Ver planes</Button>
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
