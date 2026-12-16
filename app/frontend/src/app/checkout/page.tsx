'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import PageHead from '../../components/PageHead'
import RequireAuth from '../../components/RequireAuth'
import { Empty, ErrorBox, Loading } from '../../components/States'
import { useAuth } from '../../context/AuthContext'
import { toOrderItems, useCart } from '../../context/CartContext'
import { ordersApi, paymentsApi, zardasApi, OrderPayload } from '../../lib/api'
import { money, orderCode, PAYMENT_LABEL, PHONE } from '../../lib/format'
import type { Order, OrderPreview, PaymentMethod } from '../../lib/types'

const StripePayment = dynamic(() => import('../../components/StripePayment'), { ssr: false, loading: () => <Loading /> })
const METHODS: PaymentMethod[] = process.env.NEXT_PUBLIC_STRIPE_KEY ? ['CASH', 'CARD', 'STRIPE'] : ['CASH', 'CARD']

function Choice({ checked, onChange, name, title, hint }: { checked: boolean; onChange: () => void; name: string; title: string; hint?: string }) {
  return (
    <label className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition ${checked ? 'border-brick bg-brick/5' : 'border-line'}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-5 w-5 accent-[#89220e]" />
      <span className="min-w-0">
        <span className="block font-bold">{title}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
    </label>
  )
}

function Checkout() {
  const { user } = useAuth()
  const { ready, lines, clear } = useCart()
  const [delivery, setDelivery] = useState(false)
  const [address, setAddress] = useState('')
  const [redeem, setRedeem] = useState(0)
  const [zardas, setZardas] = useState(0)
  const [method, setMethod] = useState<PaymentMethod>('CASH')
  const [preview, setPreview] = useState<OrderPreview | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<{ order: Order; clientSecret?: string; paymentError?: string; paid?: boolean } | null>(null)

  const needsAddress = delivery && address.trim().length < 8
  const payload: OrderPayload | null = useMemo(() => {
    if (!ready || !lines.length || needsAddress) return null
    return {
      items: toOrderItems(lines),
      delivery,
      ...(delivery ? { address: address.trim() } : {}),
      ...(redeem ? { redemption: { discountAmount: redeem } } : {}),
    }
  }, [ready, lines, delivery, address, redeem, needsAddress])

  useEffect(() => {
    setPreview(null)
    setError('')
    if (!payload) return
    let alive = true
    setLoading(true)
    // Espera a que se termine de escribir la dirección.
    const timer = setTimeout(() => {
      ordersApi
        .preview(payload)
        .then((p) => alive && setPreview(p))
        .catch((e: Error) => alive && setError(e.message))
        .finally(() => alive && setLoading(false))
    }, 500)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [payload, attempt])

  useEffect(() => {
    if (!user?.id) return
    zardasApi.balance(user.id).then((b) => setZardas(b?.available ?? 0)).catch(() => setZardas(0))
  }, [user?.id])

  const confirm = async () => {
    if (!payload || !preview || sending) return
    setSending(true)
    setError('')
    try {
      const order = await ordersApi.create({ ...payload, paymentMethod: method })
      // El pedido ya existe: se vacía el carrito para no enviarlo dos veces.
      setDone({ order })
      clear()
      window.scrollTo({ top: 0 })
      if (method === 'STRIPE') {
        try {
          const { clientSecret } = await paymentsApi.stripeIntent(order.id)
          if (!clientSecret) throw new Error('El pago online no está disponible.')
          setDone({ order, clientSecret })
        } catch (e) {
          setDone({ order, paymentError: (e as Error).message })
        }
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSending(false)
    }
  }

  if (done)
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <div className="card rise p-8 text-center">
          <svg viewBox="0 0 64 64" className="mx-auto h-20 w-20 text-teal" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
            <circle className="draw" pathLength={1} cx="32" cy="32" r="28" />
            <path className="draw" pathLength={1} d="M19 33l9 9 17-19" style={{ animationDelay: '1s' }} />
          </svg>
          <h2 className="mt-3 text-3xl font-bold">Pedido {orderCode(done.order)} recibido</h2>
          {done.paid && <p className="mt-1 text-teal">Pago realizado.</p>}
          {done.paymentError && (
            <p className="alert-info mt-3">No se ha podido iniciar el pago online ({done.paymentError}). Tu pedido está registrado: llámanos al {PHONE} para pagarlo.</p>
          )}
          <Link href="/orders" className="btn btn-brick mt-5">Seguir mi pedido</Link>
        </div>
        {done.clientSecret && !done.paid && <StripePayment clientSecret={done.clientSecret} onPaid={() => setDone({ ...done, paid: true })} />}
      </div>
    )

  if (!ready) return <Loading />
  if (!lines.length) return <Empty title="No hay nada que tramitar" href="/menu" action="Ver la carta" />

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="min-w-0 space-y-6">
        <div className="card space-y-3 p-5" role="radiogroup" aria-labelledby="entrega-titulo">
          <h2 id="entrega-titulo" className="text-xl font-bold">Cómo lo quieres</h2>
          <Choice name="entrega" checked={!delivery} onChange={() => setDelivery(false)} title="Recoger en el local" hint="Calle del Potro, 3" />
          <Choice name="entrega" checked={delivery} onChange={() => setDelivery(true)} title="A domicilio" hint="Solo Arroyomolinos" />
          {delivery && (
            <div className="rise">
              <label htmlFor="direccion" className="label">Dirección de entrega</label>
              <input id="direccion" className="input" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Calle, número, piso y 28939" />
              <p className="mt-1 text-sm text-muted">Incluye «Arroyomolinos» o el código postal 28939.</p>
            </div>
          )}
        </div>

        <div className="card space-y-3 p-5" role="radiogroup" aria-labelledby="pago-titulo">
          <h2 id="pago-titulo" className="text-xl font-bold">Forma de pago</h2>
          {METHODS.map((m) => (
            <Choice key={m} name="pago" checked={method === m} onChange={() => setMethod(m)} title={PAYMENT_LABEL[m]!} />
          ))}
        </div>

        {zardas >= 5 && (
          <div className="card p-5">
            <label htmlFor="zardas" className="label">Tienes {zardas} Zardas</label>
            <select id="zardas" className="input" value={redeem} onChange={(e) => setRedeem(Number(e.target.value))}>
              <option value={0}>No canjear</option>
              {[5, 10, 15].filter((v) => v <= zardas).map((v) => (
                <option key={v} value={v}>Canjear {v} Zardas ({money(v)} de descuento)</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <aside className="card min-w-0 p-5 lg:sticky lg:top-24">
        <h2 className="text-xl font-bold">Resumen</h2>
        {needsAddress ? (
          <p className="mt-3 text-muted">Escribe la dirección para calcular el total.</p>
        ) : loading ? (
          <div className="mt-3"><Loading label="Calculando el total" /></div>
        ) : preview ? (
          <div className="rise mt-3 space-y-2">
            {preview.items.map((i) => (
              <p key={i.productId} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0">{i.quantity} × {i.name}</span>
                <span className="whitespace-nowrap">{money(i.price * i.quantity)}</span>
              </p>
            ))}
            <dl className="space-y-1 border-t border-line pt-3 text-sm">
              {([['Subtotal', preview.subtotal], ['Envío', preview.deliveryFee], ['Descuento', -preview.discount]] as const)
                .filter(([label, v]) => label === 'Subtotal' || Boolean(v))
                .map(([label, v]) => (
                  <div key={label} className="flex justify-between"><dt>{label}</dt><dd>{money(v)}</dd></div>
                ))}
              <div className="flex justify-between pt-2 font-serif text-2xl font-bold text-brick"><dt>Total</dt><dd>{money(preview.total)}</dd></div>
            </dl>
          </div>
        ) : null}
        {error && (
          <div className="mt-3">
            <ErrorBox message={error} onRetry={preview ? undefined : () => setAttempt(attempt + 1)} />
            <Link href="/cart" className="mt-2 inline-block py-2 text-sm font-bold underline">Volver al carrito</Link>
          </div>
        )}
        <button type="button" className="btn btn-brick mt-5 w-full" disabled={!preview || sending} onClick={confirm}>
          {sending ? 'Enviando…' : 'Confirmar pedido'}
        </button>
      </aside>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <>
      <PageHead eyebrow="Último paso" title="Tramitar pedido" />
      <div className="wrap max-w-5xl py-8">
        <RequireAuth>
          <Checkout />
        </RequireAuth>
      </div>
    </>
  )
}
