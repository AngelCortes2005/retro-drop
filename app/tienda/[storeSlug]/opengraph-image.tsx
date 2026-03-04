import { ImageResponse } from 'next/og'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'edge'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

type Props = { params: { storeSlug: string } }

export default async function StoreOGImage({ params }: Props) {
    const supabase = await createClient()
    const { data: store } = await supabase
        .from('stores')
        .select('name, description, city')
        .eq('slug', params.storeSlug)
        .eq('status', 'approved')
        .single()

    const name = store?.name ?? 'Tienda'
    const city = store?.city ?? 'Costa Rica'
    const description = store?.description ?? 'Drops de ropa americana segunda mano'

    return new ImageResponse(
        (
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    height: '100%',
                    backgroundColor: '#09090b',
                    padding: '80px',
                    fontFamily: 'sans-serif',
                    position: 'relative',
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'radial-gradient(ellipse 80% 60% at 80% 80%, rgba(245,158,11,0.12), transparent)',
                    }}
                />

                {/* Brand */}
                <div style={{ display: 'flex', marginBottom: '40px' }}>
                    <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#f59e0b' }}>
                        Retro Drop CR
                    </span>
                </div>

                {/* Avatar placeholder */}
                <div
                    style={{
                        width: '96px',
                        height: '96px',
                        borderRadius: '24px',
                        backgroundColor: 'rgba(245,158,11,0.15)',
                        border: '2px solid rgba(245,158,11,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '48px',
                        fontWeight: 'bold',
                        color: '#f59e0b',
                        marginBottom: '32px',
                    }}
                >
                    {name[0]}
                </div>

                <h1
                    style={{
                        fontSize: '80px',
                        fontWeight: 'bold',
                        color: '#ffffff',
                        margin: '0 0 16px 0',
                        lineHeight: 1.1,
                    }}
                >
                    {name}
                </h1>
                <p style={{ fontSize: '22px', color: 'rgba(255,255,255,0.5)', margin: '0 0 24px 0' }}>
                    📍 {city}
                </p>
                <p style={{ fontSize: '26px', color: 'rgba(255,255,255,0.65)', margin: '0', maxWidth: '700px' }}>
                    {description.slice(0, 120)}{description.length > 120 ? '…' : ''}
                </p>
            </div>
        ),
        { ...size }
    )
}
