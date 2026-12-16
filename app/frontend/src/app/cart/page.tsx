'use client'

import Link from 'next/link'
import PageHead from '../../components/PageHead'
import { Empty, Loading } from '../../components/States'
import { useCart } from '../../context/CartContext'
import { money } from '../../lib/format'

export default function CartPage() {
  const { ready, lines, total, setQuantity, setNote, clear } = useCart()

  return (
    <>
      <PageHead eyebrow="Tu pedido" title="Carrito" />
      <div className="wrap max-w-3xl py-8">
        {!ready ? (
          <Loading />
        ) : !lines.length ? (
          <Empty title="Tu carrito está vacío" href="/menu" action="Ver la carta">
            Elige algo de la carta y aparecerá aquí.
          </Empty>
        ) : (
          <>
            <ul className="space-y-3">
              {lines.map((line) => (
                <li key={line.key} className="card rise p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="break-words text-lg font-bold">{line.name}</h2>
                      {line.option && <p className="text-sm text-muted">{line.option}</p>}
                      <p className="text-sm text-muted">{money(line.price)} / unidad</p>
                    </div>
                    <p key={line.quantity} className="bump whitespace-nowrap font-serif text-xl font-bold text-brick">{money(line.price * line.quantity)}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1 rounded-full bg-creamdeep p-1">
                      <button type="button" className="h-10 w-10 rounded-full bg-paper text-xl font-bold" onClick={() => setQuantity(line.key, line.quantity - 1)} aria-label={`Quitar una unidad de ${line.name}`}>−</button>
                      <span className="w-8 text-center font-bold" aria-live="polite">{line.quantity}</span>
                      <button type="button" className="h-10 w-10 rounded-full bg-paper text-xl font-bold" onClick={() => setQuantity(line.key, line.quantity + 1)} aria-label={`Añadir una unidad de ${line.name}`}>+</button>
                    </div>
                    <button type="button" className="min-h-[40px] text-sm font-bold text-brick underline" onClick={() => setQuantity(line.key, 0)}>Eliminar</button>
                  </div>
                  <label className="sr-only" htmlFor={`nota-${line.key}`}>Nota para {line.name}</label>
                  <input id={`nota-${line.key}`} className="input mt-3 !text-sm" maxLength={120} placeholder="¿Alguna nota? (sin cebolla…)" value={line.note ?? ''} onChange={(e) => setNote(line.key, e.target.value)} />
                </li>
              ))}
            </ul>
            <div className="card mt-6 p-5">
              <p className="flex items-baseline justify-between gap-3 font-serif text-2xl font-bold">
                <span>Productos</span>
                <span>{money(total)}</span>
              </p>
              <p className="mt-1 text-sm text-muted">El importe final, con envío si lo hay, lo calcula el restaurante en el siguiente paso.</p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Link href="/checkout" className="btn btn-brick flex-1">Tramitar pedido</Link>
                <Link href="/menu" className="btn btn-soft">Seguir mirando</Link>
                <button type="button" className="btn text-muted" onClick={clear}>Vaciar</button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
