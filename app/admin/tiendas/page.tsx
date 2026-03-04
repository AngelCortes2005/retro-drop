import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import AdminStoreActions from './store-actions'
import { Store } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Admin — Tiendas' }

export default async function AdminStoresPage() {
    const service = createServiceRoleClient()

    const { data: stores } = await service
        .from('stores')
        .select('id, name, slug, whatsapp, plan, status, created_at, approved_at, users(full_name)')
        .order('created_at', { ascending: false })

    const pending = (stores ?? []).filter((s) => s.status === 'pending')
    const approved = (stores ?? []).filter((s) => s.status === 'approved')
    const suspended = (stores ?? []).filter((s) => s.status === 'suspended')

    const sections = [
        { title: 'Pendientes de aprobación', stores: pending, priority: true },
        { title: 'Aprobadas', stores: approved, priority: false },
        { title: 'Suspendidas', stores: suspended, priority: false },
    ]

    return (
        <div className="p-8">
            <h1 className="font-display text-2xl font-bold mb-8">Tiendas</h1>
            <div className="space-y-10">
                {sections.map((section) => (
                    section.stores.length > 0 && (
                        <div key={section.title}>
                            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                                {section.priority && <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />}
                                {section.title}
                                <span className="text-muted-foreground text-sm font-normal">({section.stores.length})</span>
                            </h2>
                            <div className="space-y-3">
                                {section.stores.map((store) => {
                                    const user = store.users as { full_name: string | null } | null
                                    return (
                                        <Card key={store.id}>
                                            <CardContent className="flex items-center gap-4 p-4">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                                                    <Store className="h-5 w-5 text-muted-foreground" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-medium">{store.name}</h3>
                                                        <Badge variant={store.plan === 'premium' ? 'premium' : 'free'}>
                                                            {store.plan}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-0.5">
                                                        <span className="text-xs text-muted-foreground">
                                                            {user?.full_name}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            WA: {store.whatsapp}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            Registrada {formatDate(store.created_at)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <AdminStoreActions store={store} />
                                            </CardContent>
                                        </Card>
                                    )
                                })}
                            </div>
                        </div>
                    )
                ))}
            </div>
        </div>
    )
}
