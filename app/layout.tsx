import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Retro Drop — Drops de Ropa Segunda Mano en Costa Rica',
    template: '%s | Retro Drop',
  },
  description:
    'Encuentra los mejores drops de ropa americana de segunda mano en Costa Rica. Tiendas verificadas, precios reales, compra por WhatsApp.',
  keywords: ['ropa segunda mano', 'thrift', 'drops ropa', 'Costa Rica', 'vintage', 'americana'],
  openGraph: {
    type: 'website',
    locale: 'es_CR',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'Retro Drop',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        {children}
      </body>
    </html>
  )
}
