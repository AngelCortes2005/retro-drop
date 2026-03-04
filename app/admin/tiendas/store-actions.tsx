'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { approveStore, suspendStore, upgradeStoreToPremium } from '@/actions/admin.actions'
import { useRouter } from 'next/navigation'
import { CheckCircle, Ban, Star } from 'lucide-react'

type Store = {
    id: string
    name: string
    status: string
    plan: string
}

export default function AdminStoreActions({ store }: { store: Store }) {
    const [loading, setLoading] = useState(false)
    const [showPremium, setShowPremium] = useState(false)
    const [notes, setNotes] = useState('')
    const router = useRouter()

    async function handle(action: () => Promise<{ error?: string }>) {
        setLoading(true)
        await action()
        setLoading(false)
        router.refresh()
    }

    return (
        <div className="flex items-center gap-2">
            {store.status === 'pending' && (
                <Button size="sm" onClick={() => handle(() => approveStore(store.id))} disabled={loading}>
                    <CheckCircle className="h-4 w-4" /> Aprobar
                </Button>
            )}
            {store.status === 'approved' && store.plan === 'free' && (
                <>
                    {showPremium ? (
                        <div className="flex items-center gap-2">
                            <Input
                                placeholder="Referencia de pago (SINPE, etc.)"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="h-8 w-52 text-xs"
                            />
                            <Button size="sm" variant="default" onClick={() => handle(() => upgradeStoreToPremium(store.id, notes))} disabled={loading || !notes}>
                                Confirmar
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setShowPremium(false)}>Cancelar</Button>
                        </div>
                    ) : (
                        <Button size="sm" variant="outline" onClick={() => setShowPremium(true)} disabled={loading}>
                            <Star className="h-4 w-4 text-amber-400" /> Activar Premium
                        </Button>
                    )}
                </>
            )}
            {store.status !== 'suspended' && (
                <Button size="sm" variant="destructive" onClick={() => handle(() => suspendStore(store.id))} disabled={loading}>
                    <Ban className="h-4 w-4" /> Suspender
                </Button>
            )}
            {store.status === 'suspended' && (
                <Button size="sm" variant="outline" onClick={() => handle(() => approveStore(store.id))} disabled={loading}>
                    <CheckCircle className="h-4 w-4" /> Reactivar
                </Button>
            )}
        </div>
    )
}
