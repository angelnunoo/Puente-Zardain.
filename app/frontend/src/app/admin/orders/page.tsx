'use client'

import { useState } from 'react'
import AdminHead from '../../../components/AdminHead'
import { ErrorBox, Loading } from '../../../components/States'
import { useToast } from '../../../context/ToastContext'
import { useLoad } from '../../../hooks/useLoad'
import { useProductNames } from '../../../hooks/useProductNames'
import { ordersApi } from '../../../lib/api'
import { dateTime, money, orderCode, PAYMENT_LABEL, STATUS_LABEL, STATUS_STYLE } from '../../../lib/format'
import type { OrderStatus } from '../../../lib/types'

// Mismas transiciones que admite el backend.
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
}

export default function AdminOrders() {
  const { data, error, reload } = useLoad(ordersApi.list, 15000)
  const [filter, setFilter] = useState<OrderStatus | ''>('')
  const [busy, setBusy] = useState<string | null>(null)
  const nameOf = useProductNames()
  const toast = useToast()

  const change = async (id: string, status: OrderStatus) => {
    if (status === 'CANCELLED' && !window.confirm('¿Cancelar este pedido?')) return
    setBusy(id)
    try {
      await ordersApi.setStatus(id, status)
      await reload()
      toast(`Pedido: ${STATUS_LABEL[status]}`)
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(null)
    }
  }

  const orders = [...(data ?? [])]
    .filter((o) => !filter || o.status === filter)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))

  return (
    <>
      <AdminHead title="Pedidos">
        <select aria-label="Filtrar por estado" className="input !w-auto" value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | '')}>
          <option value="">Todos los estados</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </AdminHead>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? (
        !error && <Loading />
      ) : !orders.length ? (
        <p className="card p-8 text-center text-muted">No hay pedidos.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((o) => (
            <article key={o.id} className="card rise flex min-w-0 flex-col p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold">{orderCode(o)}</h2>
                <span className={`badge ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
              </div>
              <p className="text-sm text-muted">{dateTime(o.createdAt)}</p>
              <p className="mt-2 break-words text-sm font-bold">{o.user?.name} {o.user?.phone && <a className="underline" href={`tel:${o.user.phone}`}>{o.user.phone}</a>}</p>
              <p className="break-words text-sm">{o.delivery ? `Domicilio: ${o.address}` : 'Recoge en el local'}</p>
              <ul className="my-2 text-sm">
                {o.items?.map((item, i) => (
                  <li key={item.id ?? i}>{item.quantity} × {nameOf(item)} {item.customizations && <em className="text-brick">({item.customizations})</em>}</li>
                ))}
              </ul>
              <p className="mt-auto text-sm text-muted">{PAYMENT_LABEL[o.paymentMethod ?? ''] ?? o.paymentMethod} · {o.paymentStatus === 'SUCCEEDED' ? 'Pagado' : 'Sin pagar'}</p>
              <p className="font-serif text-2xl font-bold text-brick">{money(o.total)}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {NEXT[o.status]?.map((s) => (
                  <button key={s} type="button" disabled={busy === o.id} className={`btn ${s === 'CANCELLED' ? 'btn-soft' : 'btn-brick'}`} onClick={() => change(o.id, s)}>
                    {s === 'CANCELLED' ? 'Cancelar' : STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
