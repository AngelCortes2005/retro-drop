'use client'

import { useActionState, useEffect } from 'react'
import { updateDrop } from '@/actions/drop.actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'

type Drop = {
    id: string
    title: string
    description: string | null
    status: string
    scheduled_at: string | null
    expires_at: string | null
}

const initialState = { error: undefined, success: false }

function toDatetimeLocal(iso: string | null): string {
    if (!iso) return ''
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function EditDropForm({ drop }: { drop: Drop }) {
    const updateWithId = updateDrop.bind(null, drop.id)
    const [state, formAction, pending] = useActionState(updateWithId, initialState)
    const router = useRouter()

    useEffect(() => {
        if (state?.success) {
            router.push('/dashboard/drops')
        }
    }, [state?.success, router])

    return (
        <form action={formAction} className="space-y-5">
            {state?.error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {state.error}
                </div>
            )}

            <div className="space-y-2">
                <Label htmlFor="title">Título del drop *</Label>
                <Input
                    id="title"
                    name="title"
                    defaultValue={drop.title}
                    placeholder="Drop Verano 2025..."
                    required
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Descripción (opcional)</Label>
                <Textarea
                    id="description"
                    name="description"
                    defaultValue={drop.description ?? ''}
                    placeholder="Ropa americana recién llegada..."
                    rows={3}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="scheduledAt">Programar publicación</Label>
                    <Input
                        id="scheduledAt"
                        name="scheduledAt"
                        type="datetime-local"
                        defaultValue={toDatetimeLocal(drop.scheduled_at)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="expiresAt">Fecha de expiración</Label>
                    <Input
                        id="expiresAt"
                        name="expiresAt"
                        type="datetime-local"
                        defaultValue={toDatetimeLocal(drop.expires_at)}
                    />
                </div>
            </div>

            <div className="flex gap-3 pt-2">
                <Button
                    type="submit"
                    name="publishNow"
                    value="false"
                    variant="outline"
                    disabled={pending}
                >
                    Guardar cambios
                </Button>
                {drop.status === 'draft' && (
                    <Button
                        type="submit"
                        name="publishNow"
                        value="true"
                        disabled={pending}
                    >
                        {pending ? 'Guardando...' : 'Publicar ahora'}
                    </Button>
                )}
            </div>
        </form>
    )
}
