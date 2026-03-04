import { ImageResponse } from 'next/og'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'edge'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

type Props = { params: { storeSlug: string; dropSlug: string } }

export default async function DropOGImage({ params }: Props) {
    const supabase = await createClient()
    const { data: drop } = await supabase
        .from('drops')
        .select('title, description, cover_url, stores!inner(name, slug)')
        .eq('slug', params.dropSlug)
        .eq('stores.slug', params.storeSlug)
        .single()

    const storeName = (drop?.stores as any)?.name ?? 'Retro Drop'
    const title = drop?.title ?? 'Drop de Ropa'
    const description = drop?.description ?? 'Ropa americana segunda mano en Costa Rica'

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
                {/* Background gradient */}
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        background: 'radial-gradient(ellipse 80% 50% at 20% 10%, rgba(245,158,11,0.15), transparent)',
                    }}
                />

                {/* Top badge */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '48px',
                    }}
                >
                    <span
                        style={{
                            fontSize: '32px',
                            fontWeight: 'bold',
                            color: '#f59e0b',
                            letterSpacing: '-0.5px',
                        }}
                    >
                        Retro Drop
                    </span>
                    <span
                        style={{
                            backgroundColor: 'rgba(245,158,11,0.15)',
                            border: '1px solid rgba(245,158,11,0.3)',
                            color: '#f59e0b',
                            borderRadius: '20px',
                            padding: '4px 12px',
                            fontSize: '14px',
                        }}
                    >
                        CR
                    </span>
                </div>

                {/* Main content */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <p
                        style={{
                            fontSize: '20px',
                            color: 'rgba(255,255,255,0.5)',
                            marginBottom: '16px',
                            margin: '0 0 16px 0',
                        }}
                    >
                        {storeName}
                    </p>
                    <h1
                        style={{
                            fontSize: '72px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                            lineHeight: 1.1,
                            margin: '0 0 24px 0',
                            maxWidth: '900px',
                        }}
                    >
                        {title}
                    </h1>
                    {description && (
                        <p
                            style={{
                                fontSize: '28px',
                                color: 'rgba(255,255,255,0.6)',
                                margin: '0',
                                maxWidth: '800px',
                            }}
                        >
                            {description.slice(0, 100)}
                            {description.length > 100 ? '…' : ''}
                        </p>
                    )}
                </div>

                {/* Bottom */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        paddingTop: '48px',
                        borderTop: '1px solid rgba(255,255,255,0.08)',
                    }}
                >
                    <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.4)' }}>
                        Compra directo por WhatsApp · Sin intermediarios
                    </span>
                </div>
            </div>
        ),
        { ...size }
    )
}
