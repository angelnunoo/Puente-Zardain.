'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authApi } from '../lib/api'
import { readSession, SESSION_EVENT, Session, writeSession } from '../lib/session'
import type { User } from '../lib/types'

type AuthValue = {
  ready: boolean
  token: string | null
  user: User | null
  signIn: (session: Session) => void
  signOut: () => void
}

const AuthContext = createContext<AuthValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const sync = () => setSession(readSession())
    sync()
    setReady(true)
    window.addEventListener(SESSION_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(SESSION_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const signOut = useCallback(() => {
    const current = readSession()
    writeSession(null)
    if (current) authApi.logout(current.refreshToken).catch(() => {})
  }, [])

  return (
    <AuthContext.Provider
      value={{ ready, token: session?.token ?? null, user: session?.user ?? null, signIn: writeSession, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}
