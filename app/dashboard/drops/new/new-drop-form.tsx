'use client'

import { useActionState, useEffect } from 'react'
import { createDrop } from '@/actions/drop.actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'

const initialState = { error: undefined, dropId: undefined }

export default function NewDropForm() {
    const [state, formAction, pending] = useActionState(createDrop, initialState)
    const router = useRouter()

    useEffect(() => {
        if (state?.dropId) {
            router.push(`/dashboard/productos/${state.dropId}`)
        }
    }, [state?.dropId, router])

    return (
        <form action={formAction} className="space-y-5">
            {state?.error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {state.error}
                </div>
            )}

            <div className="space-y-2">
                <Label htmlFor="title">Título del drop *</Label>
                <Input id="title" name="title" placeholder="Drop Verano 2025, Lote Vintage Junio..." required />
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Descripción (opcional)</Label>
                <Textarea id="description" name="description" placeholder="Ropa americana recién llegada, tallas variadas..." rows={3} />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="scheduledAt">Programar publicación</Label>
                    <Input id="scheduledAt" name="scheduledAt" type="datetime-local" />
                    <p className="text-xs text-muted-foreground">Déjalo vacío para publicar como borrador</p>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="expiresAt">Fecha de expiración</Label>
                    <Input id="expiresAt" name="expiresAt" type="datetime-local" />
                    <p className="text-xs text-muted-foreground">Opcional — el drop expira automáticamente</p>
                </div>
            </div>

            <div className="flex gap-3 pt-2">
                <Button type="submit" name="publishNow" value="false" variant="outline" disabled={pending}>
                    Guardar como borrador
                </Button>
                <Button type="submit" name="publishNow" value="true" disabled={pending}>
                    {pending ? 'Creando...' : 'Publicar ahora'}
                </Button>
            </div>
        </form>
    )
}
