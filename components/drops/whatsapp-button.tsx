'use client'

import { Button } from '@/components/ui/button'
import { buildWhatsAppLink } from '@/lib/business-rules'
import { MessageCircle } from 'lucide-react'

type Props = {
    productId: string
    dropId: string
    storeId: string
    phone: string
    productName: string
    dropTitle: string
    storeName: string
}

export default function WhatsAppButton({
    productId, dropId, storeId,
    phone, productName, dropTitle, storeName
}: Props) {
    const waLink = buildWhatsAppLink(phone, productName, dropTitle, storeName)

    async function handleClick() {
        try {
            await fetch('/api/track-click', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId, dropId, storeId }),
            })
        } catch {
            // Fire-and-forget — tracking failure must never block purchase
        }
        window.open(waLink, '_blank', 'noopener,noreferrer')
    }

    return (
        <button
            onClick={handleClick}
            className="inline-flex items-center gap-2 h-8 px-3 text-[0.65rem] font-bold uppercase tracking-widest rounded-none transition-all duration-200 cursor-pointer bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/20 hover:border-[#25D366]/60"
        >
            <MessageCircle className="h-3.5 w-3.5" />
            WA
        </button>
    )
}
