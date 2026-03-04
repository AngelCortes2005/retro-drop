import Link from 'next/link'
import { Clock, Store } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Cuenta en revisión' }

export default function PendingApprovalPage() {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent pointer-events-none" />
            <div className="max-w-md w-full text-center animate-fade-in">
                <Link href="/" className="block mb-10">
                    <span className="font-display text-3xl font-bold gradient-text">Retro Drop</span>
                </Link>
                <div className="flex justify-center mb-6">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-500/30 bg-amber-500/10">
                        <Clock className="h-10 w-10 text-amber-400" />
                    </div>
                </div>
                <h1 className="font-display text-2xl font-bold mb-3">Tu tienda está en revisión</h1>
                <p className="text-muted-foreground mb-2">
                    Revisamos cada tienda antes de aprobarla para garantizar la calidad de la plataforma.
                </p>
                <p className="text-muted-foreground mb-8">
                    Recibirás una notificación cuando tu tienda sea aprobada. Generalmente esto toma menos de 24 horas.
                </p>
                <div className="flex gap-3 justify-center">
                    <Link href="/">
                        <Button variant="outline">Ver drops mientras tanto</Button>
                    </Link>
                </div>
                <p className="mt-6 text-xs text-muted-foreground">
                    ¿Tienes preguntas? Escríbenos directamente.
                </p>
            </div>
        </div>
    )
}
