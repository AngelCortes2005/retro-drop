import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import NewDropForm from './new-drop-form'

export const metadata: Metadata = { title: 'Nuevo drop' }

export default async function NewDropPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: store } = await supabase
        .from('stores')
        .select('id, plan')
        .eq('user_id', user.id)
        .single()

    if (!store) redirect('/registro')

    return (
        <div className="p-8 max-w-2xl">
            <Link href="/dashboard/drops" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
                <ArrowLeft className="h-4 w-4" />
                Volver a mis drops
            </Link>
            <Card>
                <CardHeader>
                    <CardTitle>Crear nuevo drop</CardTitle>
                    <CardDescription>
                        {store.plan === 'free'
                            ? 'Plan Free: 1 drop activo, hasta 10 productos'
                            : 'Plan Premium: drops y productos ilimitados'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <NewDropForm />
                </CardContent>
            </Card>
        </div>
    )
}
