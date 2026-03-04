'use client'

import { useActionState } from 'react'
import { registerStore } from '@/actions/auth.actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CheckCircle } from 'lucide-react'

const initialState = { error: undefined, success: false }

export default function RegisterForm() {
    const [state, formAction, pending] = useActionState(registerStore, initialState)

    if (state?.success) {
        return (
            <div className="flex flex-col items-center gap-4 py-8 text-center animate-fade-in">
                <CheckCircle className="h-12 w-12 text-emerald-400" />
                <h3 className="font-display text-lg font-semibold">¡Registro exitoso!</h3>
                <p className="text-sm text-muted-foreground max-w-xs">
                    Tu tienda fue creada y está pendiente de revisión.
                    Te notificaremos cuando sea aprobada.
                </p>
            </div>
        )
    }

    return (
        <form action={formAction} className="space-y-4">
            {state?.error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {state.error}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="fullName">Tu nombre</Label>
                    <Input id="fullName" name="fullName" placeholder="Ana García" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="storeName">Nombre de la tienda</Label>
                    <Input id="storeName" name="storeName" placeholder="Modas Vintage CR" required />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="tu@email.com" required />
            </div>

            <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" name="password" type="password" placeholder="Mínimo 8 caracteres" required />
            </div>

            <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp de la tienda</Label>
                <Input id="whatsapp" name="whatsapp" placeholder="88001234" required />
                <p className="text-xs text-muted-foreground">Número al que llegarán los mensajes de compra</p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="instagram">Instagram (opcional)</Label>
                <Input id="instagram" name="instagram" placeholder="@modas.vintage.cr" />
            </div>

            <div className="space-y-2">
                <Label htmlFor="description">Descripción de la tienda (opcional)</Label>
                <Textarea
                    id="description"
                    name="description"
                    placeholder="Ropa americana de segunda mano, actualizo cada semana..."
                    rows={3}
                />
            </div>

            <Button type="submit" className="w-full" disabled={pending}>
                {pending ? 'Registrando...' : 'Crear tienda'}
            </Button>
        </form>
    )
}
