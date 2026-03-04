import type { Metadata } from 'next'
import Link from 'next/link'
import RegisterForm from './register-form'

export const metadata: Metadata = { title: 'Registrar tienda — Retro Drop' }

export default function RegisterPage() {
    return (
        <div className="min-h-screen bg-[var(--color-background)] flex">
            {/* Left panel — form */}
            <div className="flex-1 flex items-start justify-center px-6 py-12 overflow-y-auto">
                <div className="w-full max-w-md animate-fade-in">
                    {/* Mobile brand */}
                    <Link href="/" className="brand-mark block mb-10 lg:hidden">RETRO<span>DROP</span></Link>

                    <div className="mb-8">
                        <p className="label-overline text-[var(--color-clay)] mb-2">Nuevo en Retro Drop</p>
                        <h1 className="font-headline text-4xl text-[var(--color-cream)]">ABRE TU TIENDA</h1>
                        <p className="text-[var(--color-muted-foreground)] text-sm mt-2">
                            Revisamos cada tienda antes de aprobarla. Normalmente 24-48 horas.
                        </p>
                    </div>

                    <RegisterForm />

                    <p className="mt-6 text-xs text-[var(--color-muted-foreground)] text-center">
                        ¿Ya tienes cuenta?{' '}
                        <Link href="/login" className="text-[var(--color-clay)] hover:text-[var(--color-cream)] transition-colors font-semibold">
                            Inicia sesión
                        </Link>
                    </p>
                </div>
            </div>

            {/* Right panel — brand */}
            <div className="hidden lg:flex lg:w-2/5 relative overflow-hidden border-l border-[var(--color-border)] flex-col justify-between p-12 bg-[var(--color-secondary)]">
                {/* Ghost text background */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
                    <span className="hero-number select-none">NEW</span>
                </div>

                <Link href="/" className="brand-mark relative z-10">RETRO<span>DROP</span></Link>

                <div className="relative z-10 space-y-6">
                    {[
                        { n: '01', title: 'Registra tu tienda', desc: 'Crea tu perfil con nombre, Instagram y WhatsApp.' },
                        { n: '02', title: 'Aprobación en 24h', desc: 'Verificamos cada tienda manualmente.' },
                        { n: '03', title: 'Publica drops', desc: 'Agrega piezas con fotos y precios.' },
                        { n: '04', title: 'Recibe clientes', desc: 'Clientes te contactan directo por WhatsApp.' },
                    ].map(step => (
                        <div key={step.n} className="flex items-start gap-4">
                            <span className="font-headline text-2xl text-[var(--color-clay)] leading-none">{step.n}</span>
                            <div>
                                <p className="font-display font-semibold text-sm text-[var(--color-cream)]">{step.title}</p>
                                <p className="text-xs text-[var(--color-muted-foreground)] mt-0.5">{step.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
