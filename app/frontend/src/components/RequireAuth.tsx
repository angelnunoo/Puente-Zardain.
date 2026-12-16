'use client'

import { usePathname } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import { Empty, Loading } from './States'

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { ready, token } = useAuth()
  const pathname = usePathname()
  if (!ready) return <Loading />
  if (!token)
    return (
      <Empty title="Inicia sesión" href={`/login?next=${encodeURIComponent(pathname)}`} action="Entrar">
        Necesitas tu cuenta para ver esta página.
      </Empty>
    )
  return <>{children}</>
}
