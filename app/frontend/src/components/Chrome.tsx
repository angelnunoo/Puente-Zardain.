'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCart } from '../context/CartContext'
import { money } from '../lib/format'
import SiteFooter from './SiteFooter'

// Pie y barra de carrito, solo en las páginas de cliente.
export default function Chrome() {
  const pathname = usePathname()
  const { count, total } = useCart()
  if (pathname.startsWith('/admin')) return null
  const showBar = count > 0 && (pathname === '/menu' || pathname === '/')
  return (
    <>
      <SiteFooter />
      {showBar && (
        <>
          <div className="h-20 bg-night" />
          <div className="fixed inset-x-0 bottom-0 z-30 p-3">
            <Link href="/cart" className="btn btn-brick rise mx-auto flex w-full max-w-md !justify-between shadow-2xl">
              <span key={count} className="bump rounded-full bg-amber px-3 py-1 text-amberdark">{count}</span>
              <span>Ver mi pedido</span>
              <span>{money(total)}</span>
            </Link>
          </div>
        </>
      )}
    </>
  )
}
