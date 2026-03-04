import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import EditDropForm from './edit-drop-form'

export const metadata: Metadata = { title: 'Editar drop' }

type Props = { params: { id: string } }

export default async function EditDropPage({ params }: Props) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: store } = await supabase
        .from('stores')
        .select('id, plan, status')
        .eq('user_id', user.id)
        .single()

    if (!store || store.status !== 'approved') redirect('/pending-approval')

    const { data: drop } = await supabase
        .from('drops')
        .select('id, title, description, status, scheduled_at, expires_at')
        .eq('id', params.id)
        .eq('store_id', store.id)
        .single()

    if (!drop) notFound()

    return (
        <div className="p-8 max-w-2xl">
            <Link
                href="/dashboard/drops"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
            >
                <ArrowLeft className="h-4 w-4" />
                Volver a mis drops
            </Link>
            <Card>
                <CardHeader>
                    <CardTitle>Editar drop</CardTitle>
                    <CardDescription>
                        Modifica los datos de tu drop. Los cambios se reflejarán de inmediato.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <EditDropForm drop={drop} />
                </CardContent>
            </Card>
        </div>
    )
}
