'use client'

import { useEffect, useMemo, useState } from 'react'
import Combinado from '../../components/Combinado'
import PageHead from '../../components/PageHead'
import Reveal from '../../components/Reveal'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { useMenu } from '../../hooks/useMenu'
import { money, PHONE, PHONE_HREF } from '../../lib/format'
import type { MenuEntry } from '../../lib/menu'

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function MenuPage() {
  const { categories, status } = useMenu()
  const { add } = useCart()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [active, setActive] = useState('raciones')
  const online = status === 'online'

  const filtered = useMemo(() => {
    const q = plain(search.trim())
    if (!q) return categories
    return categories
      .map((c) => ({ ...c, items: c.items.filter((i) => plain(`${i.name} ${i.description ?? ''}`).includes(q)) }))
      .filter((c) => c.items.length)
  }, [categories, search])

  // Marca la categoría visible mientras se hace scroll.
  useEffect(() => {
    const onScroll = () => {
      let current = filtered[0]?.id ?? ''
      for (const c of filtered) {
        const el = document.getElementById(c.id)
        if (el && el.getBoundingClientRect().top < 220) current = c.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [filtered])

  useEffect(() => {
    // Centra la pestaña activa sin mover la página.
    const tab = document.getElementById(`tab-${active}`)
    const bar = tab?.parentElement
    if (tab && bar) bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.clientWidth) / 2, behavior: 'smooth' })
  }, [active])

  const addItem = (item: MenuEntry, productId: string, price: number, option?: string) => {
    add({ productId, name: item.name, price, option })
    toast(`${item.name} añadido`)
  }

  return (
    <>
      <PageHead eyebrow="Cocina tradicional · Producto de calidad" title="La carta">
        Precios con IVA incluido. Consulta al personal por alérgenos.
      </PageHead>

      <div className="sticky top-16 z-30 border-b border-line bg-cream/95 backdrop-blur">
        <div className="wrap py-2">
          <label htmlFor="buscar" className="sr-only">Buscar en la carta</label>
          <input id="buscar" type="search" className="input" placeholder="Buscar en la carta" value={search} onChange={(e) => setSearch(e.target.value)} />
          <nav aria-label="Categorías" className="relative mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {filtered.map((c) => (
              <a
                key={c.id}
                id={`tab-${c.id}`}
                href={`#${c.id}`}
                aria-current={active === c.id ? 'true' : undefined}
                className="flex min-h-[40px] flex-none items-center gap-1.5 rounded-full border border-line bg-paper px-4 text-sm font-bold transition aria-[current]:border-brick aria-[current]:bg-brick aria-[current]:text-cream"
              >
                <span aria-hidden="true">{c.icon}</span>
                {c.name}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="wrap py-6">
        {status === 'offline' && (
          <p className="alert-info">
            Ahora mismo no se pueden hacer pedidos online. Llámanos al{' '}
            <a className="font-bold underline" href={PHONE_HREF}>{PHONE}</a>.
          </p>
        )}
        <p className="sr-only" role="status">{search ? `${filtered.reduce((n, c) => n + c.items.length, 0)} resultados` : ''}</p>
        {!filtered.length && <p className="card mt-6 p-8 text-center text-muted">No hay platos que coincidan con tu búsqueda.</p>}

        {filtered.map((category) => {
          const isCombo = category.id === 'combinados'
          const comboProduct = isCombo ? category.items[0]?.options[0] : undefined
          return (
            <section key={category.id} id={category.id} className="scroll-mt-48 pt-8">
              <Reveal>
                <h2 className="flex items-center gap-3 text-3xl font-bold">
                  <span aria-hidden="true">{category.icon}</span>
                  {category.name}
                </h2>
                {category.note && <p className="mt-1 text-sm font-bold text-brick">{category.note}</p>}
              </Reveal>
              {isCombo ? (
                <Reveal className="mt-4 space-y-3">
                  <p className="font-serif text-xl">
                    Precio del plato combinado: <strong className="text-brick">{money(comboProduct?.price)}</strong>
                  </p>
                  <Combinado
                    onAdd={
                      online && comboProduct?.productId && category.items[0]
                        ? (choice) => addItem(category.items[0]!, comboProduct.productId!, comboProduct.price!, choice)
                        : undefined
                    }
                  />
                </Reveal>
              ) : (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {category.items.map((item, i) => (
                    <li key={item.key} className="min-w-0">
                      <Reveal delay={(i % 3) * 80} className="h-full">
                        <article className="card card-hover flex h-full flex-col p-4">
                          <h3 className="break-words text-lg font-bold leading-snug">{item.name}</h3>
                          {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
                          <div className="mt-auto space-y-2 pt-3">
                            {item.options.map((o) => (
                              <div key={o.label || 'único'} className="flex min-h-[40px] items-center gap-2">
                                {o.label && <span className="text-sm text-muted">{o.label}</span>}
                                <span className="dots" />
                                <span className="whitespace-nowrap font-serif text-lg font-bold text-brick">
                                  {o.price === null ? 'Consultar' : money(o.price)}
                                </span>
                                {online && o.productId && o.price !== null && (
                                  <button
                                    type="button"
                                    disabled={o.soldOut}
                                    onClick={() => addItem(item, o.productId!, o.price!)}
                                    className="btn btn-amber !min-h-[40px] !px-4"
                                    aria-label={`Añadir ${item.name} ${o.label}`}
                                  >
                                    {o.soldOut ? 'Agotado' : '+ Añadir'}
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </article>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </>
  )
}
