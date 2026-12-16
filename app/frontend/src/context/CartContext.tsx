'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type CartLine = {
  key: string
  productId: string
  name: string
  // Precio orientativo para pintar el carrito; el importe real lo calcula el servidor.
  price: number
  quantity: number
  option?: string
  note?: string
}

type CartValue = {
  ready: boolean
  lines: CartLine[]
  count: number
  total: number
  add: (item: { productId: string; name: string; price: number; option?: string }) => void
  setQuantity: (key: string, quantity: number) => void
  setNote: (key: string, note: string) => void
  clear: () => void
}

const STORAGE_KEY = 'pz-cart'
const MAX = 50
const CartContext = createContext<CartValue | undefined>(undefined)

function load(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter(
      (l) =>
        l && typeof l.key === 'string' && typeof l.productId === 'string' && typeof l.name === 'string' &&
        Number.isFinite(l.price) && Number.isInteger(l.quantity) && l.quantity > 0 && l.quantity <= MAX,
    )
  } catch {
    return []
  }
}

// Une las líneas del mismo producto: el backend espera un producto por línea.
export function toOrderItems(lines: CartLine[]) {
  const byProduct = new Map<string, { quantity: number; notes: string[] }>()
  for (const line of lines) {
    const entry = byProduct.get(line.productId) ?? { quantity: 0, notes: [] }
    entry.quantity += line.quantity
    const detail = [line.option, line.note?.trim()].filter(Boolean).join(', ')
    if (detail) entry.notes.push(`${line.quantity}x ${detail}`)
    byProduct.set(line.productId, entry)
  }
  return Array.from(byProduct, ([productId, v]) => ({
    productId,
    quantity: v.quantity,
    ...(v.notes.length ? { customizations: v.notes.join(' | ') } : {}),
  }))
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setLines(load())
    setReady(true)
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((fn: (prev: CartLine[]) => CartLine[]) => {
    setLines((prev) => {
      const next = fn(prev)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Sin almacenamiento el carrito dura lo que dure la pestaña.
      }
      return next
    })
  }, [])

  const value: CartValue = {
    ready,
    lines,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    total: lines.reduce((s, l) => s + l.price * l.quantity, 0),
    add: ({ productId, name, price, option }) => {
      const key = `${productId}|${option ?? ''}`
      update((prev) =>
        prev.some((l) => l.key === key)
          ? prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(MAX, l.quantity + 1) } : l))
          : [...prev, { key, productId, name, price, option, quantity: 1 }],
      )
    },
    setQuantity: (key, quantity) =>
      update((prev) =>
        quantity <= 0
          ? prev.filter((l) => l.key !== key)
          : prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(MAX, quantity) } : l)),
      ),
    setNote: (key, note) => update((prev) => prev.map((l) => (l.key === key ? { ...l, note } : l))),
    clear: () => update(() => []),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart debe usarse dentro de CartProvider')
  return context
}
