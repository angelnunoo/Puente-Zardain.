'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import AuthShell from '../../components/AuthShell'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../lib/api'

const FIELDS = [
  { name: 'name', label: 'Nombre', type: 'text', autoComplete: 'name', minLength: 2 },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', minLength: 5 },
  { name: 'phone', label: 'Teléfono', type: 'tel', autoComplete: 'tel', minLength: 9 },
  { name: 'password', label: 'Contraseña (mínimo 8 caracteres)', type: 'password', autoComplete: 'new-password', minLength: 8 },
  { name: 'confirm', label: 'Repite la contraseña', type: 'password', autoComplete: 'new-password', minLength: 8 },
]

export default function Register() {
  const { signIn } = useAuth()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const { name = '', email = '', phone = '', password = '', confirm = '' } = data
    if (password !== confirm) return setError('Las contraseñas no coinciden.')
    if (!/^\+?[\d\s-]{9,15}$/.test(phone.trim())) return setError('Revisa el teléfono.')
    setBusy(true)
    setError('')
    try {
      await authApi.register({ name: name.trim(), email: email.trim(), phone: phone.replace(/[\s-]/g, ''), password })
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
      return
    }
    try {
      const res = await authApi.login(email.trim(), password)
      signIn({ token: res.access_token, refreshToken: res.refresh_token, user: res.user })
      router.push('/menu')
    } catch {
      router.push('/login')
    }
  }

  return (
    <AuthShell title="Crear cuenta" subtitle="Para hacer pedidos y seguirlos">
      <form onSubmit={submit} className="space-y-4" method="post">
        {error && <p className="alert-error" role="alert">{error}</p>}
        {FIELDS.map((f) => (
          <div key={f.name}>
            <label className="label" htmlFor={f.name}>{f.label}</label>
            <input className="input" id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} minLength={f.minLength} required />
          </div>
        ))}
        <button className="btn btn-brick w-full" disabled={busy}>{busy ? 'Creando cuenta…' : 'Crear cuenta'}</button>
        <p className="text-center text-sm text-muted">
          Al registrarte guardamos tus datos según la <Link className="underline" href="/privacy">información de privacidad</Link>.
        </p>
      </form>
      <p className="mt-4 text-center text-sm">
        ¿Ya tienes cuenta? <Link className="inline-block py-2 font-bold text-brick underline" href="/login">Entrar</Link>
      </p>
    </AuthShell>
  )
}
