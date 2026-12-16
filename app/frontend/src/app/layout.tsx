import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '../context/AuthContext'
import { CartProvider } from '../context/CartContext'
import { ToastProvider } from '../context/ToastContext'
import SiteHeader from '../components/SiteHeader'
import Chrome from '../components/Chrome'

export const metadata: Metadata = {
  title: { default: 'Puente de Zardaín — Cocina casera en Arroyomolinos', template: '%s · Puente de Zardaín' },
  description: 'Bar restaurante de cocina casera en Arroyomolinos. Consulta la carta y haz tu pedido.',
  icons: { icon: '/favicon.svg' },
  themeColor: '#332018',
}


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              <SiteHeader />
              <main id="contenido" className="min-h-[60vh]">{children}</main>
              <Chrome />
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
