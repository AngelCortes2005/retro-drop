import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import FeaturedActions from './featured-actions'
import { Star, Package } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Admin — Destacados' }

export default async function AdminFeaturedPage() {
    const service = createServiceRoleClient()

    const { data: activeDrops } = await service
        .from('drops')
        .select('id, title, featured_until, created_at, stores(name)')
        .eq('status', 'active')
        .order('featured_until', { ascending: false, nullsFirst: false })

    const featured = (activeDrops ?? []).filter(
        (d) => d.featured_until && new Date(d.featured_until) > new Date()
    )
    const notFeatured = (activeDrops ?? []).filter(
        (d) => !d.featured_until || new Date(d.featured_until) <= new Date()
    )

    return (
        <div className="p-8">
            <h1 className="font-display text-2xl font-bold mb-2">Destacados</h1>
            <p className="text-sm text-muted-foreground mb-8">
                Administra qué drops aparecen primeros en la página principal
            </p>

            {featured.length > 0 && (
                <div className="mb-8">
                    <h2 className="font-semibold mb-4 flex items-center gap-2">
                        <Star className="h-4 w-4 text-amber-400" />
                        Actualmente destacados ({featured.length})
                    </h2>
                    <div className="space-y-3">
                        {featured.map((drop) => {
                            const store = drop.stores as { name: string } | null
                            return (
                                <Card key={drop.id} className="featured-shimmer">
                                    <CardContent className="flex items-center gap-4 p-4">
                                        <Star className="h-5 w-5 text-amber-400 flex-shrink-0" />
                                        <div className="flex-1">
                                            <p className="font-medium">{drop.title}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {store?.name} · Destacado hasta {formatDate(drop.featured_until!)}
                                            </p>
                                        </div>
                                        <FeaturedActions dropId={drop.id} isFeatured />
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>
            )}

            <div>
                <h2 className="font-semibold mb-4 flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    Drops activos sin destacar ({notFeatured.length})
                </h2>
                <div className="space-y-3">
                    {notFeatured.map((drop) => {
                        const store = drop.stores as { name: string } | null
                        return (
                            <Card key={drop.id}>
                                <CardContent className="flex items-center gap-4 p-4">
                                    <div className="flex-1">
                                        <p className="font-medium">{drop.title}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {store?.name} · Creado {formatDate(drop.created_at)}
                                        </p>
                                    </div>
                                    <FeaturedActions dropId={drop.id} isFeatured={false} />
                                </CardContent>
                            </Card>
                        )
                    })}
                    {notFeatured.length === 0 && (
                        <p className="text-sm text-muted-foreground">Todos los drops activos están destacados.</p>
                    )}
                </div>
            </div>
        </div>
    )
}
