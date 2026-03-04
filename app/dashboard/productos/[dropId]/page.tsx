import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowLeft, Plus, Tag, CheckCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { formatCRC } from '@/lib/utils'
import ProductForm from './product-form'
import ProductActions from './product-actions'

type Props = { params: { dropId: string } }

export default async function ProductsPage({ params }: Props) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const service = createServiceRoleClient()

    // Verify drop ownership
    const { data: drop } = await service
        .from('drops')
        .select('id, title, status, stores!inner(user_id, plan)')
        .eq('id', params.dropId)
        .single()

    const store = drop?.stores as { user_id: string; plan: string } | null
    if (!drop || store?.user_id !== user.id) redirect('/dashboard/drops')

    const { data: products } = await service
        .from('products')
        .select('*')
        .eq('drop_id', params.dropId)
        .order('created_at', { ascending: true })

    const maxProducts = store?.plan === 'premium' ? Infinity : 10
    const productCount = products?.length ?? 0
    const atLimit = productCount >= maxProducts

    const conditionLabel: Record<string, string> = {
        excellent: 'Excelente',
        good: 'Bueno',
        fair: 'Regular',
    }

    return (
        <div className="p-8">
            <Link href="/dashboard/drops" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
                <ArrowLeft className="h-4 w-4" />
                Volver a drops
            </Link>

            <div className="mb-8">
                <h1 className="font-display text-2xl font-bold">{drop.title}</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    {productCount}{maxProducts !== Infinity ? `/${maxProducts}` : ''} productos
                    {atLimit && store?.plan === 'free' && (
                        <span className="ml-2 text-amber-400">— Límite alcanzado. <Link href="/dashboard/cuenta" className="underline">Actualiza a Premium</Link></span>
                    )}
                </p>
            </div>

            {/* Product list */}
            <div className="grid grid-cols-1 gap-4 mb-8 lg:grid-cols-2">
                {(products ?? []).map((product) => (
                    <Card key={product.id}>
                        <CardContent className="flex items-start gap-4 p-4">
                            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-muted overflow-hidden">
                                {product.image_urls?.[0] ? (
                                    <img src={product.image_urls[0]} alt={product.name} className="h-full w-full object-cover" />
                                ) : (
                                    <Tag className="h-5 w-5 text-muted-foreground/40" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-medium truncate">{product.name}</h3>
                                    {product.status === 'sold' && (
                                        <span className="text-xs text-emerald-400 font-medium">Vendido</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                    <span className="text-sm font-semibold text-primary">{formatCRC(product.price)}</span>
                                    {product.size && <span className="text-xs text-muted-foreground">Talla {product.size}</span>}
                                    {product.brand && <span className="text-xs text-muted-foreground">{product.brand}</span>}
                                    {product.condition && <span className="text-xs text-muted-foreground">{conditionLabel[product.condition]}</span>}
                                </div>
                            </div>
                            <ProductActions product={product} dropId={params.dropId} />
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Add product form */}
            {!atLimit && (
                <div>
                    <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                        <Plus className="h-5 w-5" /> Agregar producto
                    </h2>
                    <Card>
                        <CardContent className="p-6">
                            <ProductForm dropId={params.dropId} />
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
