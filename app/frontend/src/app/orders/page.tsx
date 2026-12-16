'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useState } from 'react'
import PageHead from '../../components/PageHead'
import RequireAuth from '../../components/RequireAuth'
import { Empty, ErrorBox, Loading } from '../../components/States'
import { useProductNames } from '../../hooks/useProductNames'
import { ordersApi } from '../../lib/api'
import { dateTime, money, orderCode, PAYMENT_LABEL, STATUS_LABEL, STATUS_STYLE } from '../../lib/format'
import type { Order, OrderStatus } from '../../lib/types'

const OrderChat = dynamic(() => import('../../components/OrderChat'), { ssr: false, loading: () => <Loading /> })
const STEPS: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED']

function Progress({ status }: { status: OrderStatus }) {
  if (status === 'CANCELLED') return null
  const at = STEPS.indexOf(status)
  return (
    <ol className="my-4 grid grid-cols-5 gap-1" aria-label={`Estado: ${STATUS_LABEL[status]}`}>
      {STEPS.map((s, i) => (
        <li key={s} className="min-w-0 text-center">
          <span className={`block h-2 rounded-full transition-colors duration-700 ${i <= at ? 'bg-brick' : 'bg-creamdeep'} ${i === at && at < 4 ? 'animate-pulse' : ''}`} />
          <span className={`mt-1 hidden text-xs sm:block ${i === at ? 'font-bold' : 'text-muted'}`}>{STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  )
}

function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState('')
  const [chat, setChat] = useState<string | null>(null)
  const [wait, setWait] = useState<number | null>(null)
  const nameOf = useProductNames()

  const load = useCallback(async () => {
    try {
      const data = await ordersApi.list()
      setOrders([...(Array.isArray(data) ? data : [])].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)))
      setError('')
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    load()
    ordersApi.estimate().then((e) => setWait(e?.estimatedMinutes ?? null)).catch(() => {})
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [load])

  if (!orders) return error ? <ErrorBox message={error} onRetry={load} /> : <Loading />
  if (!orders.length) return <Empty title="Aún no tienes pedidos" href="/menu" action="Ver la carta" />

  const active = orders.some((o) => !['DELIVERED', 'CANCELLED'].includes(o.status))

  return (
    <div className="space-y-4">
      {error && <ErrorBox message={error} onRetry={load} />}
      {active && wait !== null && <p className="alert-info">Tiempo estimado de la cocina ahora: <strong>{wait} min</strong></p>}
      {orders.map((o) => (
        <article key={o.id} className="card rise p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Pedido {orderCode(o)}</h2>
            <span className={`badge ${STATUS_STYLE[o.status] ?? 'bg-creamdeep'}`}>{STATUS_LABEL[o.status] ?? o.status}</span>
          </div>
          <p className="text-sm text-muted">{dateTime(o.createdAt)}</p>
          <Progress status={o.status} />
          <ul className="text-sm">
            {o.items?.map((item, i) => (
              <li key={item.id ?? i}>
                {item.quantity} × {nameOf(item)}
                {item.customizations && <span className="text-muted"> ({item.customizations})</span>}
              </li>
            ))}
          </ul>
          <p className="mt-3 break-words text-sm text-muted">
            {o.delivery ? `Entrega en ${o.address}` : 'Recogida en el local'} · {PAYMENT_LABEL[o.paymentMethod ?? ''] ?? o.paymentMethod}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="font-serif text-2xl font-bold text-brick">{money(o.total)}</p>
            <button type="button" className="btn btn-soft" aria-expanded={chat === o.id} onClick={() => setChat(chat === o.id ? null : o.id)}>
              {chat === o.id ? 'Cerrar chat' : 'Hablar con el restaurante'}
            </button>
          </div>
          {chat === o.id && (
            <OrderChat orderId={o.id} onStatus={(status) => setOrders((prev) => prev?.map((x) => (x.id === o.id ? { ...x, status } : x)) ?? null)} />
          )}
        </article>
      ))}
    </div>
  )
}

export default function OrdersPage() {
  return (
    <>
      <PageHead eyebrow="Seguimiento" title="Mis pedidos" />
      <div className="wrap max-w-3xl py-8">
        <RequireAuth>
          <Orders />
        </RequireAuth>
      </div>
    </>
  )
}
