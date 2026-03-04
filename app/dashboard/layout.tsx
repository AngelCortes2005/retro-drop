import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/actions/auth.actions'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LayoutDashboard, Package, BarChart3, Settings, LogOut, Star, ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: store } = await supabase
        .from('stores')
        .select('id, name, slug, plan, status, logo_url')
        .eq('user_id', user.id)
        .single()

    if (!store) redirect('/registro')
    if ((store as any).status === 'pending') redirect('/pending-approval')
    if ((store as any).status === 'suspended') redirect('/pending-approval')

    const s = store as any

    const navItems = [
        { href: '/dashboard/drops', label: 'Drops', icon: Package },
        { href: '/dashboard/estadisticas', label: 'Stats', icon: BarChart3 },
        { href: '/dashboard/cuenta', label: 'Cuenta', icon: Settings },
    ]

    return (
        <div className="min-h-screen bg-[var(--color-background)] flex">
            {/* Sidebar */}
            <aside className="w-52 shrink-0 border-r border-[var(--color-border)] flex flex-col bg-[var(--color-card)] sticky top-0 h-screen">
                {/* Brand */}
                <div className="p-5 border-b border-[var(--color-border)]">
                    <Link href="/">
                        <span className="brand-mark text-lg">RETRO<span>DROP</span></span>
                    </Link>
                </div>

                {/* Store info */}
                <div className="p-4 border-b border-[var(--color-border)]">
                    <div className="flex items-center gap-2.5 mb-2">
                        {s.logo_url ? (
                            <img src={s.logo_url} alt={s.name} className="h-8 w-8 rounded-full object-cover border border-[var(--color-border)]" />
                        ) : (
                            <div className="h-8 w-8 rounded-none bg-[var(--color-clay)] flex items-center justify-center text-xs font-bold text-white shrink-0">
                                {s.name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="min-w-0">
                            <p className="font-display font-bold text-xs text-[var(--color-cream)] truncate">{s.name}</p>
                            <Badge variant={s.plan === 'premium' ? 'clay' : 'secondary'} className="mt-0.5">
                                {s.plan === 'premium' ? '★ Premium' : 'Free'}
                            </Badge>
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 p-3 space-y-0.5">
                    {navItems.map(({ href, label, icon: Icon }) => (
                        <Link key={href} href={href}
                            className="flex items-center justify-between gap-2.5 rounded-none px-3 py-2.5 text-xs font-semibold uppercase tracking-widest text-[var(--color-muted-foreground)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-cream)] transition-colors group">
                            <div className="flex items-center gap-2.5">
                                <Icon className="h-3.5 w-3.5" />
                                {label}
                            </div>
                            <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                    ))}

                    {s.plan === 'premium' && (
                        <div className="pt-3 pb-1">
                            <span className="label-overline px-3 block">Premium</span>
                        </div>
                    )}
                </nav>

                {/* Logout */}
                <div className="p-3 border-t border-[var(--color-border)]">
                    <form action={logout}>
                        <Button type="submit" variant="ghost" size="sm" className="w-full justify-start gap-2.5 text-[var(--color-muted-foreground)]">
                            <LogOut className="h-3.5 w-3.5" />
                            Salir
                        </Button>
                    </form>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 min-w-0">
                {children}
            </main>
        </div>
    )
}
