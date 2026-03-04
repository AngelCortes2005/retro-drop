import type { Metadata } from 'next'
import Link from 'next/link'
import LoginForm from './login-form'

export const metadata: Metadata = { title: 'Ingresar — Retro Drop' }

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-[var(--color-background)] flex">
            {/* Left panel — brand */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden border-r border-[var(--color-border)] flex-col justify-between p-12">
                {/* Ghost text background */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                    <span className="hero-number select-none">IN</span>
                </div>

                <Link href="/" className="brand-mark relative z-10">RETRO<span>DROP</span></Link>

                <div className="relative z-10">
                    <div className="h-px w-12 bg-[var(--color-clay)] mb-4" />
                    <p className="font-headline text-[3.5rem] leading-none text-[var(--color-cream)] mb-4">
                        BIENVENIDO<br />DE VUELTA
                    </p>
                    <p className="text-[var(--color-muted-foreground)] text-sm leading-relaxed max-w-xs">
                        Gestiona tus drops, agrega productos y conecta con clientes por WhatsApp.
                    </p>
                </div>
            </div>

            {/* Right panel — form */}
            <div className="flex-1 flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-sm animate-fade-in">
                    {/* Mobile brand */}
                    <Link href="/" className="brand-mark block mb-10 lg:hidden text-center">RETRO<span>DROP</span></Link>

                    <div className="mb-8">
                        <p className="label-overline text-[var(--color-clay)] mb-2">Acceso de tiendas</p>
                        <h1 className="font-headline text-4xl text-[var(--color-cream)]">INICIAR SESIÓN</h1>
                    </div>

                    <LoginForm />

                    <p className="mt-6 text-xs text-[var(--color-muted-foreground)] text-center">
                        ¿Primera vez?{' '}
                        <Link href="/registro" className="text-[var(--color-clay)] hover:text-[var(--color-cream)] transition-colors font-semibold">
                            Registra tu tienda
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
