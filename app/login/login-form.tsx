'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

export default function LoginForm() {
    const [error, setError] = useState<string>('')
    const [pending, setPending] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError('')
        setPending(true)

        const form = e.currentTarget
        const email = (form.elements.namedItem('email') as HTMLInputElement).value
        const password = (form.elements.namedItem('password') as HTMLInputElement).value

        const supabase = createClient()
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })

        if (authError || !data.user) {
            setError('Credenciales incorrectas')
            setPending(false)
            return
        }

        // Check role from DB
        const { data: userData } = await supabase
            .from('users')
            .select('role')
            .eq('id', data.user.id)
            .single()

        if (userData?.role === 'admin') {
            window.location.href = '/admin/tiendas'
        } else {
            window.location.href = '/dashboard/drops'
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-red-400">
                    {error}
                </div>
            )}
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="tu@email.com" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" required />
            </div>
            <button
                type="submit"
                disabled={pending}
                className="w-full h-10 rounded-full bg-[var(--color-volt)] text-[var(--color-coal)] text-sm font-semibold hover:bg-[#b6f040] hover:shadow-[0_0_24px_rgba(163,230,53,0.3)] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
                {pending ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
        </form>
    )
}
