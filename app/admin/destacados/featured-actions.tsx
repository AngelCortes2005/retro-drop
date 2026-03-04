'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { setFeaturedDrop, removeFeaturedDrop } from '@/actions/admin.actions'
import { useRouter } from 'next/navigation'
import { Star, X } from 'lucide-react'

const DURATIONS = [
    { label: '24 horas', hours: 24 },
    { label: '3 días', days: 3 },
    { label: '7 días', days: 7 },
]

export default function FeaturedActions({
    dropId,
    isFeatured,
}: {
    dropId: string
    isFeatured: boolean
}) {
    const [loading, setLoading] = useState(false)
    const [showOptions, setShowOptions] = useState(false)
    const router = useRouter()

    async function handleSet(duration: { hours?: number; days?: number }) {
        setLoading(true)
        await setFeaturedDrop(dropId, duration)
        setLoading(false)
        setShowOptions(false)
        router.refresh()
    }

    async function handleRemove() {
        setLoading(true)
        await removeFeaturedDrop(dropId)
        setLoading(false)
        router.refresh()
    }

    if (isFeatured) {
        return (
            <Button size="sm" variant="outline" onClick={handleRemove} disabled={loading}>
                <X className="h-4 w-4" /> Quitar
            </Button>
        )
    }

    return (
        <div className="relative">
            <Button size="sm" variant="outline" onClick={() => setShowOptions(!showOptions)} disabled={loading}>
                <Star className="h-4 w-4 text-amber-400" /> Destacar
            </Button>
            {showOptions && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowOptions(false)} />
                    <div className="absolute right-0 top-10 z-20 rounded-lg border border-border bg-card shadow-xl p-1 w-36">
                        {DURATIONS.map((d) => (
                            <button
                                key={d.label}
                                onClick={() => handleSet(d)}
                                className="flex w-full items-center rounded-md px-3 py-2 text-sm hover:bg-secondary transition-colors"
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}
