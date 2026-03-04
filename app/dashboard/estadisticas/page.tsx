import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BarChart3, TrendingUp, Star, Lock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Estadísticas — Retro Drop' }

export default async function EstadisticasPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: store } = await supabase
        .from('stores')
        .select('id, plan, status')
        .eq('user_id', user.id)
        .single()

    if (!store || store.status !== 'approved') redirect('/pending-approval')

    // Premium gate
    if (store.plan !== 'premium') {
        return (
            <div className="p-8 flex items-center justify-center min-h-[60vh]">
                <div className="max-w-md text-center">
                    <div className="flex justify-center mb-6">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/10 border-2 border-amber-500/30">
                            <Lock className="h-10 w-10 text-amber-400" />
                        </div>
                    </div>
                    <h1 className="font-display text-2xl font-bold mb-3">Estadísticas Premium</h1>
                    <p className="text-muted-foreground mb-6">
                        Accede a métricas de clics, tasas de conversión y rendimiento de tus drops.
                        Disponible en el plan Premium.
                    </p>
                    <Link href="/dashboard/cuenta">
                        <Button>
                            <Star className="h-4 w-4" />
                            Ver planes
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    // Fetch click stats for this store's drops
    const { data: drops } = await supabase
        .from('drops')
        .select('id, title, slug, status, created_at')
        .eq('store_id', store.id)
        .order('created_at', { ascending: false })
        .limit(20)

    const dropIds = (drops ?? []).map((d) => d.id)

    const { data: clicks } = dropIds.length > 0 ? await supabase
        .from('drop_clicks')
        .select('drop_id, product_id, created_at')
        .in('drop_id', dropIds) : { data: [] }

    // Aggregate clicks per drop
    const clicksByDrop: Record<string, number> = {}
    for (const click of clicks ?? []) {
        clicksByDrop[click.drop_id] = (clicksByDrop[click.drop_id] ?? 0) + 1
    }

    const totalClicks = Object.values(clicksByDrop).reduce((a, b) => a + b, 0)

    // Last 7 days
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const recentClicks = (clicks ?? []).filter(
        (c) => new Date(c.created_at) > sevenDaysAgo
    ).length

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="font-display text-2xl font-bold">Estadísticas</h1>
                <p className="text-sm text-muted-foreground mt-1">Métricas de rendimiento de tus drops</p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <BarChart3 className="h-4 w-4" />
                            Clics totales
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="font-display text-3xl font-bold">{totalClicks}</p>
                        <p className="text-xs text-muted-foreground mt-1">en todos tus drops</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Últimos 7 días
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="font-display text-3xl font-bold">{recentClicks}</p>
                        <p className="text-xs text-muted-foreground mt-1">clics recientes</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <BarChart3 className="h-4 w-4" />
                            Drops con clics
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="font-display text-3xl font-bold">{Object.keys(clicksByDrop).length}</p>
                        <p className="text-xs text-muted-foreground mt-1">de {(drops ?? []).length} drops</p>
                    </CardContent>
                </Card>
            </div>

            {/* Per-drop breakdown */}
            <div>
                <h2 className="font-display text-lg font-semibold mb-4">Por drop</h2>
                {(!drops || drops.length === 0) ? (
                    <p className="text-muted-foreground text-sm">Aún no tienes drops creados.</p>
                ) : (
                    <div className="space-y-3">
                        {drops.map((drop) => {
                            const count = clicksByDrop[drop.id] ?? 0
                            const maxClicks = Math.max(...Object.values(clicksByDrop), 1)
                            const pct = Math.round((count / maxClicks) * 100)
                            return (
                                <div key={drop.id} className="rounded-xl border border-border bg-card p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <div>
                                            <p className="font-medium text-sm">{drop.title}</p>
                                            <p className="text-xs text-muted-foreground capitalize">{drop.status}</p>
                                        </div>
                                        <span className="font-display text-xl font-bold text-primary">{count}</span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-primary transition-all"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">{count} {count === 1 ? 'clic' : 'clics'} en WhatsApp</p>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
