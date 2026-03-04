import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import { Store, Star, CheckCircle } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mi Cuenta — Retro Drop' }

const FREE_FEATURES = [
    '1 drop activo simultáneo',
    'Hasta 10 productos por drop',
    'Perfil de tienda público',
    'Botón de WhatsApp integrado',
]

const PREMIUM_FEATURES = [
    'Drops ilimitados simultáneos',
    'Productos ilimitados por drop',
    'Drops destacados en el home',
    'Estadísticas de clics y rendimiento',
    'Perfil verificado con badge',
    'Soporte prioritario',
]

export default async function CuentaPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: store } = await supabase
        .from('stores')
        .select('id, name, slug, description, whatsapp, instagram, city, plan, status, created_at')
        .eq('user_id', user.id)
        .single()

    if (!store || store.status !== 'approved') redirect('/pending-approval')

    const { count: dropsCount } = await supabase
        .from('drops')
        .select('id', { count: 'exact', head: true })
        .eq('store_id', store.id)

    return (
        <div className="p-8 max-w-3xl">
            <div className="mb-8">
                <h1 className="font-display text-2xl font-bold">Mi Cuenta</h1>
                <p className="text-sm text-muted-foreground mt-1">Información de tu tienda en Retro Drop</p>
            </div>

            {/* Store Info */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                        <Store className="h-4 w-4" />
                        Información de la tienda
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-muted-foreground mb-1">Nombre</p>
                            <p className="font-medium">{store.name}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground mb-1">Ciudad</p>
                            <p className="font-medium">{store.city ?? '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground mb-1">WhatsApp</p>
                            <p className="font-medium">{store.whatsapp}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground mb-1">Instagram</p>
                            <p className="font-medium">{store.instagram ?? '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground mb-1">URL de tienda</p>
                            <p className="font-medium text-primary">retrodrop.cr/tienda/{store.slug}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground mb-1">Miembro desde</p>
                            <p className="font-medium">{formatDate(store.created_at)}</p>
                        </div>
                    </div>
                    {store.description && (
                        <div>
                            <p className="text-xs text-muted-foreground mb-1">Descripción</p>
                            <p className="text-sm text-foreground">{store.description}</p>
                        </div>
                    )}
                    <div className="pt-2 border-t border-border flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{dropsCount ?? 0} drops creados en total</span>
                        <span>·</span>
                        <span>Email: {user.email}</span>
                    </div>
                </CardContent>
            </Card>

            {/* Plan */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Free Plan */}
                <Card className={`relative ${store.plan === 'free' ? 'border-primary/40 bg-primary/5' : 'opacity-60'}`}>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base">Plan Free</CardTitle>
                            {store.plan === 'free' && (
                                <Badge variant="secondary">Plan actual</Badge>
                            )}
                        </div>
                        <CardDescription>
                            <span className="font-display text-2xl font-bold text-foreground">₡0</span>
                            <span className="text-muted-foreground"> / mes</span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                            {FREE_FEATURES.map((f) => (
                                <li key={f} className="flex items-start gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 text-muted-foreground/60 mt-0.5 shrink-0" />
                                    {f}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                {/* Premium Plan */}
                <Card className={`relative ${store.plan === 'premium' ? 'border-amber-500/40 bg-amber-500/5' : 'border-amber-500/20'}`}>
                    {store.plan !== 'premium' && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                            <span className="rounded-full bg-amber-500 px-3 py-0.5 text-xs font-semibold text-amber-950">
                                Recomendado
                            </span>
                        </div>
                    )}
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base flex items-center gap-1.5">
                                <Star className="h-4 w-4 text-amber-400" />
                                Plan Premium
                            </CardTitle>
                            {store.plan === 'premium' && (
                                <Badge variant="premium">Activo</Badge>
                            )}
                        </div>
                        <CardDescription>
                            <span className="font-display text-2xl font-bold text-foreground">₡15,000</span>
                            <span className="text-muted-foreground"> / mes</span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                            {PREMIUM_FEATURES.map((f) => (
                                <li key={f} className="flex items-start gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                                    {f}
                                </li>
                            ))}
                        </ul>
                        {store.plan !== 'premium' && (
                            <div className="mt-5">
                                <a
                                    href="https://wa.me/50600000000?text=Hola%2C%20quiero%20actualizar%20mi%20tienda%20al%20plan%20Premium%20en%20Retro%20Drop"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-amber-950 hover:bg-amber-400 transition-colors"
                                >
                                    <Star className="h-4 w-4" />
                                    Actualizar a Premium
                                </a>
                                <p className="text-xs text-muted-foreground text-center mt-2">
                                    Contactamos por WhatsApp para activar tu plan
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
