'use client'

import { Button } from '@/components/ui/button'
import { markProductAsSold, deleteProduct } from '@/actions/product.actions'
import { CheckCircle, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Product = { id: string; status: string; name: string }

export default function ProductActions({ product, dropId }: { product: Product; dropId: string }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    async function handleSold() {
        setLoading(true)
        await markProductAsSold(product.id)
        setLoading(false)
        router.refresh()
    }

    async function handleDelete() {
        if (!confirm(`¿Eliminar "${product.name}"?`)) return
        setLoading(true)
        await deleteProduct(product.id, dropId)
        setLoading(false)
        router.refresh()
    }

    return (
        <div className="flex items-center gap-1 flex-shrink-0">
            {product.status === 'available' && (
                <Button variant="ghost" size="icon" onClick={handleSold} disabled={loading} title="Marcar como vendido">
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                </Button>
            )}
            <Button variant="ghost" size="icon" onClick={handleDelete} disabled={loading} title="Eliminar">
                <Trash2 className="h-4 w-4 text-destructive/70 hover:text-destructive" />
            </Button>
        </div>
    )
}
