'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { updateDropStatus, deleteDrop } from '@/actions/drop.actions'
import Link from 'next/link'
import { MoreHorizontal, Trash2, Play, Square, AlertCircle, Pencil } from 'lucide-react'
import { useRouter } from 'next/navigation'

type Drop = {
    id: string
    title: string
    status: string
}

export default function DropsActions({ drop }: { drop: Drop }) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    async function handle(action: () => Promise<{ error?: string }>) {
        setLoading(true)
        setError(null)
        const result = await action()
        setLoading(false)
        if (result.error) {
            setError(result.error)
        } else {
            setOpen(false)
            router.refresh()
        }
    }

    return (
        <div className="relative">
            <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} disabled={loading}>
                <MoreHorizontal className="h-4 w-4" />
            </Button>

            {open && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 top-10 z-20 w-52 rounded-lg border border-border bg-card shadow-xl p-1">
                        {error && (
                            <div className="flex items-start gap-2 p-2 text-xs text-destructive bg-destructive/10 rounded-md mb-1">
                                <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                                {error}
                            </div>
                        )}
                        {drop.status === 'draft' && (
                            <Link
                                href={`/dashboard/drops/${drop.id}`}
                                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-secondary transition-colors"
                                onClick={() => setOpen(false)}
                            >
                                <Pencil className="h-4 w-4 text-muted-foreground" />
                                Editar drop
                            </Link>
                        )}
                        {drop.status === 'draft' && (
                            <button
                                onClick={() => handle(() => updateDropStatus(drop.id, 'active'))}
                                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-secondary transition-colors"
                            >
                                <Play className="h-4 w-4 text-emerald-400" />
                                Publicar ahora
                            </button>
                        )}
                        {drop.status === 'active' && (
                            <button
                                onClick={() => handle(() => updateDropStatus(drop.id, 'finished'))}
                                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-secondary transition-colors"
                            >
                                <Square className="h-4 w-4 text-amber-400" />
                                Finalizar drop
                            </button>
                        )}
                        {drop.status !== 'active' && (
                            <button
                                onClick={() => handle(() => deleteDrop(drop.id))}
                                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                            >
                                <Trash2 className="h-4 w-4" />
                                Eliminar
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}
