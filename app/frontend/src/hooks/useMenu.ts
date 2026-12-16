'use client'

import { useEffect, useState } from 'react'
import { productsApi } from '../lib/api'
import { menuFromProducts, MenuCategory, STATIC_MENU } from '../lib/menu'

// Pinta la carta publicada desde el primer momento y la sustituye por la del backend si responde.
export function useMenu() {
  const [categories, setCategories] = useState<MenuCategory[]>(STATIC_MENU)
  const [status, setStatus] = useState<'loading' | 'online' | 'offline'>('loading')

  useEffect(() => {
    let alive = true
    productsApi
      .list(true)
      .then((products) => {
        if (!alive) return
        const menu = Array.isArray(products) ? menuFromProducts(products) : []
        if (menu.length) setCategories(menu)
        setStatus(menu.length ? 'online' : 'offline')
      })
      .catch(() => alive && setStatus('offline'))
    return () => {
      alive = false
    }
  }, [])

  return { categories, status }
}
