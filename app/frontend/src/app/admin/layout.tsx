'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Empty, ErrorBox, Loading } from '../../components/States'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../lib/api'

const LINKS = [
  ['/admin', 'Panel'],
  ['/admin/orders', 'Pedidos'],
  ['/admin/products', 'Productos'],
  ['/admin/schedule', 'Horarios'],
  ['/admin/zardas', 'Zardas'],
  ['/admin/analytics', 'Analítica'],
  ['/admin/incidents', 'Incidencias'],
] as const

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { ready, token } = useAuth()
  const pathname = usePathname()
  const [access, setAccess] = useState<'checking' | 'ok' | 'denied' | 'error'>('checking')
  const [attempt, setAttempt] = useState(0)
  const signedIn = Boolean(token)

  // El rol se comprueba en el servidor, no en lo guardado en el navegador.
  useEffect(() => {
    if (!signedIn) return
    let alive = true
    setAccess('checking')
    authApi
      .me()
      .then((me) => alive && setAccess(me.role === 'ADMIN' ? 'ok' : 'denied'))
      .catch(() => alive && setAccess('error'))
    return () => {
      alive = false
    }
  }, [signedIn, attempt])

  return (
    <div className="wrap py-6">
      {!ready ? (
        <Loading />
      ) : !token ? (
        <Empty title="Zona de gestión" href={`/login?next=${encodeURIComponent(pathname)}`} action="Entrar">
          Inicia sesión con una cuenta de administración.
        </Empty>
      ) : access === 'denied' ? (
        <Empty title="Sin permiso" href="/" action="Volver al inicio">Tu cuenta no es de administración.</Empty>
      ) : access === 'error' ? (
        <ErrorBox message="No se ha podido comprobar tu acceso." onRetry={() => setAttempt(attempt + 1)} />
      ) : access === 'checking' ? (
        <Loading label="Comprobando acceso" />
      ) : (
        <>
          <nav aria-label="Gestión" className="relative mb-6 flex gap-2 overflow-x-auto pb-2">
            {LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className="flex min-h-[40px] flex-none items-center rounded-full border border-line bg-paper px-4 text-sm font-bold transition hover:-translate-y-0.5 aria-[current=page]:border-terradeep aria-[current=page]:bg-terradeep aria-[current=page]:text-cream"
              >
                {label}
              </Link>
            ))}
          </nav>
          {children}
        </>
      )}
    </div>
  )
}
