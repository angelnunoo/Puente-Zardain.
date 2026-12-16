'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import AuthShell from '../../components/AuthShell'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../lib/api'
import { PHONE, PHONE_HREF } from '../../lib/format'
import { safeNext } from '../../lib/redirect'

export default function Login() {
  const { signIn } = useAuth()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    try {
      const res = await authApi.login(String(data.get('email')).trim(), String(data.get('password')))
      signIn({ token: res.access_token, refreshToken: res.refresh_token, user: res.user })
      router.push(safeNext(window.location.search, res.user?.role === 'ADMIN' ? '/admin' : '/menu'))
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Entrar" subtitle="Tu cuenta de Puente de Zardaín">
      <form onSubmit={submit} className="space-y-4" method="post">
        {error && <p className="alert-error" role="alert">{error}</p>}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Contraseña</label>
          <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <button className="btn btn-brick w-full" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="mt-5 text-center text-sm">
        ¿No tienes cuenta? <Link className="inline-block py-2 font-bold text-brick underline" href="/register">Regístrate</Link>
      </p>
      <p className="text-center text-sm text-muted">
        ¿Has olvidado la contraseña? Llámanos al <a className="font-bold underline" href={PHONE_HREF}>{PHONE}</a>.
      </p>
    </AuthShell>
  )
}
