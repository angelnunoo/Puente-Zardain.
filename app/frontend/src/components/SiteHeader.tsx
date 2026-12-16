'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function SiteHeader() {
  const pathname = usePathname()
  const { ready, user, token, signOut } = useAuth()
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { href: '/menu', label: 'La carta' },
    { href: '/schedule', label: 'Horario' },
    ...(ready && token
      ? [
          { href: '/orders', label: 'Mis pedidos' },
          { href: '/profile', label: 'Mi perfil' },
          ...(user?.role === 'ADMIN' ? [{ href: '/admin', label: 'Gestión' }] : []),
        ]
      : [{ href: '/login', label: 'Entrar' }]),
  ]

  return (
    <header
      className={`sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur transition-shadow ${scrolled ? 'shadow-[0_8px_28px_#3320181f]' : ''}`}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-amber focus:p-2 focus:font-bold">
        Saltar al contenido
      </a>
      <div className="wrap flex h-16 items-center justify-between gap-2">
        <Link href="/" className="group flex min-h-[44px] min-w-0 items-center gap-2 font-serif text-lg font-bold sm:text-xl">
          <Image src="/logo.png" alt="" width={40} height={40} className="h-10 w-10 flex-none rounded-full transition duration-500 group-hover:-rotate-12 group-hover:scale-110" />
          <span className="truncate">Puente de Zardaín</span>
        </Link>
        <div className="flex flex-none items-center gap-1">
          <nav aria-label="Principal" className="hidden items-center gap-6 pr-4 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? 'page' : undefined}
                className="relative py-3 text-sm font-bold after:absolute after:inset-x-0 after:bottom-1.5 after:h-[3px] after:origin-left after:scale-x-0 after:rounded after:bg-brick after:transition-transform hover:after:scale-x-100 aria-[current=page]:text-brick aria-[current=page]:after:scale-x-100"
              >
                {l.label}
              </Link>
            ))}
            {ready && token && (
              <button type="button" onClick={signOut} className="py-3 text-sm font-bold text-muted hover:text-brick">
                Salir
              </button>
            )}
          </nav>
          <Link href="/cart" className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-creamdeep" aria-label={`Carrito, ${count} productos`}>
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 9h14l-1.2 11H6.2zM9 9V7a3 3 0 0 1 6 0v2" />
            </svg>
            {count > 0 && (
              <span key={count} className="bump absolute right-0 top-0 grid h-5 min-w-[20px] place-items-center rounded-full bg-brick px-1 text-[11px] font-bold text-cream">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-paper md:hidden"
            aria-expanded={open}
            aria-controls="nav-movil"
            aria-label="Menú de navegación"
            onClick={() => setOpen(!open)}
          >
            <span className="relative block h-4 w-5">
              <span className={`absolute left-0 h-0.5 w-5 bg-ink transition-all ${open ? 'top-[7px] rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 top-[7px] h-0.5 w-5 bg-ink transition-opacity ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-ink transition-all ${open ? 'top-[7px] -rotate-45' : 'top-[14px]'}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="nav-movil" aria-label="Principal" className="border-t border-line bg-cream md:hidden">
          <div className="wrap flex flex-col py-2">
            {links.map((l, i) => (
              <Link key={l.href} href={l.href} className="rise border-b border-line/70 py-3 font-serif text-xl font-bold last:border-0" style={{ animationDelay: `${i * 50}ms` }}>
                {l.label}
              </Link>
            ))}
            {ready && token && (
              <button type="button" onClick={signOut} className="py-3 text-left text-sm font-bold text-brick">
                Cerrar sesión
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
