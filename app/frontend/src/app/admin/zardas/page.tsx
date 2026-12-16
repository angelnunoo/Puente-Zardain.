'use client'

import { useCallback, useEffect, useState } from 'react'
import AdminHead from '../../../components/AdminHead'
import { ErrorBox, Loading } from '../../../components/States'
import { useToast } from '../../../context/ToastContext'
import { useLoad } from '../../../hooks/useLoad'
import { ordersApi, zardasApi } from '../../../lib/api'
import { dateTime } from '../../../lib/format'
import type { ZardasBalance, ZardasEntry } from '../../../lib/types'

export default function AdminZardas() {
  const { data: orders, error, reload } = useLoad(ordersApi.list)
  const [userId, setUserId] = useState('')
  const [account, setAccount] = useState<{ balance: ZardasBalance; history: ZardasEntry[] } | null>(null)
  const toast = useToast()

  // No hay listado de usuarios: se ofrecen los clientes que ya han pedido.
  const customers = new Map<string, string>()
  orders?.forEach((o) => {
    const id = o.userId ?? o.user?.id
    if (id) customers.set(id, o.user?.name || o.user?.email || id)
  })

  const load = useCallback(async () => {
    setAccount(null)
    if (!userId) return
    try {
      const [balance, history] = await Promise.all([zardasApi.balance(userId), zardasApi.history(userId)])
      setAccount({ balance, history })
    } catch (e) {
      toast((e as Error).message, 'error')
    }
  }, [userId, toast])
  useEffect(() => {
    load()
  }, [load])

  const adjust = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const amount = Number(f.get('amount'))
    if (!Number.isInteger(amount) || !amount) return toast('Indica un número entero distinto de cero.', 'error')
    try {
      await zardasApi.adjust(userId, amount, String(f.get('reason')))
      form.reset()
      toast('Saldo ajustado')
      load()
    } catch (err) {
      toast((err as Error).message, 'error')
    }
  }

  return (
    <>
      <AdminHead title="Zardas" />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!orders ? (
        !error && <Loading />
      ) : (
        <div className="card p-5">
          <label className="label" htmlFor="cliente">Cliente</label>
          <select id="cliente" className="input" value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">Elige un cliente con pedidos</option>
            {Array.from(customers, ([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
          {account && (
            <div className="rise mt-4">
              <p className="font-serif text-4xl font-bold text-brick">{account.balance.available} Zardas</p>
              <form onSubmit={adjust} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[8rem_1fr_auto]">
                <input className="input" name="amount" type="number" step={1} required aria-label="Cantidad (negativa para restar)" placeholder="±10" />
                <input className="input" name="reason" required aria-label="Motivo" placeholder="Motivo del ajuste" />
                <button className="btn btn-brick">Ajustar</button>
              </form>
              <ul className="mt-4 divide-y divide-line">
                {account.history.map((h) => (
                  <li key={h.id} className="flex justify-between gap-3 py-2 text-sm">
                    <span>{h.reason} <span className="text-muted">· {dateTime(h.createdAt)}</span></span>
                    <strong>{h.amount > 0 ? `+${h.amount}` : h.amount}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </>
  )
}
