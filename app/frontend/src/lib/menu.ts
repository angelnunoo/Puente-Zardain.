import { CARTA } from './carta'
import type { Product } from './types'

export type MenuEntry = {
  key: string
  name: string
  description?: string
  // productId solo existe cuando el plato viene del backend y se puede pedir online.
  options: { label: string; price: number | null; productId?: string; soldOut?: boolean }[]
}
export type MenuCategory = { id: string; name: string; note?: string; icon: string; items: MenuEntry[] }

const ICONS: Record<string, string> = {
  raciones: '🥘', hamburguesas: '🍔', bocadillos: '🥖', tostas: '🍞', sandwiches: '🥪', ensaladas: '🥗', combinados: '🍳',
}

const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// La casa no ofrece apartado de bebidas en la web.
const HIDDEN = /bebida|refresco|drink|cerveza|vino/

export const STATIC_MENU: MenuCategory[] = CARTA.map((c) => ({
  id: c.id,
  name: c.name,
  note: c.note,
  icon: ICONS[c.id] ?? '🍽️',
  items: c.items.map((item, i) => ({
    key: `${c.id}-${i}`,
    name: item.name,
    description: item.description,
    options: item.variants,
  })),
}))

export function menuFromProducts(products: Product[]): MenuCategory[] {
  const groups = new Map<string, MenuCategory>()
  for (const p of products) {
    const categorySlug = slug(p.category || 'otros')
    if (p.active === false || HIDDEN.test(categorySlug)) continue
    const base = STATIC_MENU.find((c) => categorySlug.startsWith(c.id.slice(0, 5)))
    const id = base?.id ?? categorySlug
    const group = groups.get(id) ?? { id, name: base?.name ?? p.category, note: base?.note, icon: base?.icon ?? '🍽️', items: [] }
    group.items.push({
      key: p.id,
      name: p.name,
      description: p.description ?? undefined,
      options: [{ label: '', price: p.price, productId: p.id, soldOut: p.stock !== undefined && p.stock <= 0 }],
    })
    groups.set(id, group)
  }
  const order = STATIC_MENU.map((c) => c.id)
  const rank = (id: string) => (order.indexOf(id) + 1 || order.length + 1)
  return Array.from(groups.values()).sort((a, b) => rank(a.id) - rank(b.id))
}
