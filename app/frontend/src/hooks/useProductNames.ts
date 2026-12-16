'use client'

import { useEffect, useState } from 'react'
import { productsApi } from '../lib/api'
import type { OrderItem } from '../lib/types'

// El listado de pedidos puede llegar sin el nombre del producto.
export function useProductNames() {
  const [names, setNames] = useState<Record<string, string>>({})
  useEffect(() => {
    productsApi
      .list()
      .then((list) => setNames(Object.fromEntries(list.map((p) => [p.id, p.name]))))
      .catch(() => {})
  }, [])
  return (item: OrderItem) => item.product?.name ?? names[item.productId] ?? 'Producto'
}
