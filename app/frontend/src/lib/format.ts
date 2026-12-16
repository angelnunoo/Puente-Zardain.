import type { OrderStatus } from './types'

const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
export const money = (n: number | null | undefined) => (typeof n === 'number' && isFinite(n) ? eur.format(n) : '—')

export function dateTime(value: string | Date) {
  const d = new Date(value)
  if (isNaN(d.getTime())) return '—'
  return d.toLocaleString('es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  PREPARING: 'En preparación',
  READY: 'Listo',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
}

export const STATUS_STYLE: Record<OrderStatus, string> = {
  PENDING: 'bg-amber/30 text-amberdark',
  CONFIRMED: 'bg-teal/15 text-teal',
  PREPARING: 'bg-amber text-amberdark',
  READY: 'bg-teal text-cream',
  DELIVERED: 'bg-creamdeep text-ink',
  CANCELLED: 'bg-brick/15 text-brickdeep',
}

export const PAYMENT_LABEL: Record<string, string> = {
  CASH: 'Efectivo',
  CARD: 'Tarjeta al recoger o recibir',
  STRIPE: 'Tarjeta online',
}

export const orderCode = (o: { id: string; orderNumber?: number }) => `#${o.orderNumber ?? o.id.slice(0, 8)}`

export const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export const PHONE = '916 09 53 63'
export const PHONE_HREF = 'tel:+34916095363'
export const ADDRESS = 'Calle del Potro, 3 · 28939 Arroyomolinos, Madrid'
export const MAPS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=Puente+de+Zarda%C3%ADn%2C+Calle+del+Potro%2C+3%2C+28939+Arroyomolinos%2C+Madrid'
