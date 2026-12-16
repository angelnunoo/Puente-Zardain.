'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import PageHead from '../../components/PageHead'
import RequireAuth from '../../components/RequireAuth'
import { useAuth } from '../../context/AuthContext'
import { zardasApi } from '../../lib/api'
import { dateTime } from '../../lib/format'
import type { ZardasBalance, ZardasEntry } from '../../lib/types'

function Profile() {
  const { user, signOut } = useAuth()
  const [balance, setBalance] = useState<ZardasBalance | null>(null)
  const [history, setHistory] = useState<ZardasEntry[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!user?.id) return
    Promise.all([zardasApi.balance(user.id), zardasApi.history(user.id)])
      .then(([b, h]) => {
        setBalance(b)
        setHistory(Array.isArray(h) ? h : [])
      })
      .catch(() => setFailed(true))
  }, [user?.id])

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <div className="card rise min-w-0 p-5">
        <h2 className="text-xl font-bold">Tus datos</h2>
        <dl className="mt-3 space-y-2 break-words">
          {([['Nombre', user?.name], ['Email', user?.email], ['Teléfono', user?.phone]] as const).map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-bold">{value || '—'}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/orders" className="btn btn-brick">Mis pedidos</Link>
          <button type="button" className="btn btn-soft" onClick={signOut}>Cerrar sesión</button>
        </div>
      </div>
      <div className="on-dark rise min-w-0 rounded-2xl bg-terradeep p-5 text-cream" style={{ animationDelay: '.12s' }}>
        <h2 className="text-xl font-bold text-amber">Tus Zardas</h2>
        {failed ? (
          <p className="mt-3 text-cream/80">No se pueden consultar ahora.</p>
        ) : (
          <>
            <p className="mt-2 font-serif text-6xl font-bold">{balance ? balance.available : '…'}</p>
            {balance?.league && <p className="text-cream/80">{balance.league}</p>}
            <ul className="mt-4 space-y-2 text-sm">
              {history.slice(0, 5).map((h) => (
                <li key={h.id} className="flex justify-between gap-3 border-t border-cream/15 pt-2">
                  <span className="min-w-0">
                    {h.reason}
                    <span className="block text-xs text-cream/60">{dateTime(h.createdAt)}</span>
                  </span>
                  <strong className="text-amber">{h.amount > 0 ? `+${h.amount}` : h.amount}</strong>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <>
      <PageHead eyebrow="Tu cuenta" title="Mi perfil" />
      <div className="wrap max-w-4xl py-8">
        <RequireAuth>
          <Profile />
        </RequireAuth>
      </div>
    </>
  )
}
