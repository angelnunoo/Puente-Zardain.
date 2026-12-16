// Sesión en localStorage. El rol guardado solo sirve para pintar la interfaz:
// la autorización real la decide siempre el backend.
import type { User } from './types'

export type Session = { token: string; refreshToken: string; user: User | null }

export const SESSION_EVENT = 'pz:session'

export function readSession(): Session | null {
  if (typeof window === 'undefined') return null
  try {
    const token = localStorage.getItem('token')
    const refreshToken = localStorage.getItem('refreshToken')
    if (!token || !refreshToken) return null
    let user: User | null = null
    try {
      user = JSON.parse(localStorage.getItem('user') || 'null')
    } catch {
      user = null
    }
    return { token, refreshToken, user }
  } catch {
    return null
  }
}

export function writeSession(session: Session | null) {
  try {
    if (session) {
      localStorage.setItem('token', session.token)
      localStorage.setItem('refreshToken', session.refreshToken)
      localStorage.setItem('user', JSON.stringify(session.user))
    } else {
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
    }
  } catch {
    // Almacenamiento bloqueado: la sesión no se conserva.
  }
  window.dispatchEvent(new Event(SESSION_EVENT))
}
