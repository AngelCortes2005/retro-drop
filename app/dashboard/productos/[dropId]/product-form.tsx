'use client'

import { useActionState } from 'react'
import { createProduct } from '@/actions/product.actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Única']
const CONDITIONS = [
    { value: 'excellent', label: 'Excelente' },
    { value: 'good', label: 'Bueno' },
    { value: 'fair', label: 'Regular' },
]

export default function ProductForm({ dropId }: { dropId: string }) {
    const boundAction = createProduct.bind(null, dropId)
    const initialState = { error: undefined, productId: undefined }
    const [state, formAction, pending] = useActionState(boundAction, initialState)
    const router = useRouter()
    const formRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        if (state?.productId) {
            formRef.current?.reset()
            router.refresh()
        }
    }, [state?.productId, router])

    return (
        <form ref={formRef} action={formAction} className="space-y-4">
            {state?.error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {state.error}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2 sm:col-span-1">
                    <Label htmlFor="name">Nombre del producto *</Label>
                    <Input id="name" name="name" placeholder="Chaqueta Levi's Vintage" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="price">Precio (₡) *</Label>
                    <Input id="price" name="price" type="number" min="0" placeholder="15000" required />
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="size">Talla</Label>
                    <select id="size" name="size" className="flex h-10 w-full rounded-lg border border-input bg-muted px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                        <option value="">Sin talla</option>
                        {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="brand">Marca</Label>
                    <Input id="brand" name="brand" placeholder="Levi's, H&M..." />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="condition">Estado</Label>
                    <select id="condition" name="condition" className="flex h-10 w-full rounded-lg border border-input bg-muted px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                        <option value="">Sin especificar</option>
                        {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Descripción (opcional)</Label>
                <Textarea id="description" name="description" placeholder="Detalle del producto, medidas..." rows={2} />
            </div>

            <Button type="submit" disabled={pending}>
                {pending ? 'Guardando...' : 'Agregar producto'}
            </Button>
        </form>
    )
}
