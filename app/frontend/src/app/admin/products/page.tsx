'use client'

import { useCallback, useState } from 'react'
import AdminHead from '../../../components/AdminHead'
import { ErrorBox, Loading } from '../../../components/States'
import { useToast } from '../../../context/ToastContext'
import { useLoad } from '../../../hooks/useLoad'
import { productsApi } from '../../../lib/api'
import { CARTA } from '../../../lib/carta'
import { money } from '../../../lib/format'
import type { Product } from '../../../lib/types'

export default function AdminProducts() {
  const loader = useCallback(() => productsApi.list(), [])
  const { data, error, reload } = useLoad(loader)
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()

  const run = async (action: () => Promise<unknown>, ok: string) => {
    setBusy(true)
    try {
      await action()
      toast(ok)
      await reload()
      return true
    } catch (e) {
      toast((e as Error).message, 'error')
      return false
    } finally {
      setBusy(false)
    }
  }

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const price = Number(String(f.get('price')).replace(',', '.'))
    if (!(price > 0)) return toast('El precio debe ser mayor que cero.', 'error')
    const values = {
      name: String(f.get('name')).trim(),
      category: String(f.get('category')),
      description: String(f.get('description')).trim(),
      price,
      stock: Number(f.get('stock')),
    }
    const ok = await run(
      () => (editing === 'new' || !editing ? productsApi.create(values) : productsApi.update(editing.id, values)),
      'Producto guardado',
    )
    if (ok) setEditing(null)
  }

  const current = editing && editing !== 'new' ? editing : null
  const categories = Array.from(new Set([...CARTA.map((c) => c.name), ...(data?.map((p) => p.category) ?? [])]))
  const list = data?.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())) ?? []

  return (
    <>
      <AdminHead title="Productos">
        <button type="button" className="btn btn-brick" onClick={() => setEditing('new')}>Nuevo producto</button>
      </AdminHead>
      {error && <ErrorBox message={error} onRetry={reload} />}

      {editing && (
        <form key={current?.id ?? 'new'} onSubmit={save} className="card rise mb-5 grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
          <label className="label">Nombre<input className="input mt-1" name="name" required defaultValue={current?.name} /></label>
          <label className="label">
            Categoría
            <select className="input mt-1" name="category" defaultValue={current?.category ?? categories[0]}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="label">Precio (€)<input className="input mt-1" name="price" inputMode="decimal" required defaultValue={current?.price} /></label>
          <label className="label">Existencias<input className="input mt-1" name="stock" type="number" min={0} required defaultValue={current?.stock ?? 50} /></label>
          <label className="label sm:col-span-2">Descripción<textarea className="input mt-1" name="description" rows={2} defaultValue={current?.description ?? ''} /></label>
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn btn-brick" disabled={busy}>Guardar</button>
            <button type="button" className="btn btn-soft" onClick={() => setEditing(null)}>Cancelar</button>
          </div>
        </form>
      )}

      {!data ? (
        !error && <Loading />
      ) : (
        <>
          <input type="search" aria-label="Buscar producto" className="input mb-4" placeholder="Buscar producto" value={search} onChange={(e) => setSearch(e.target.value)} />
          {!list.length && <p className="card p-8 text-center text-muted">No hay productos.</p>}
          <ul className="space-y-2">
            {list.map((p) => (
              <li key={p.id} className={`card flex flex-wrap items-center justify-between gap-3 p-4 ${p.active === false ? 'opacity-60' : ''}`}>
                <div className="min-w-0">
                  <p className="break-words font-bold">{p.name}</p>
                  <p className="text-sm text-muted">{p.category} · {money(p.price)} · {p.stock ?? 0} uds.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-soft" onClick={() => { setEditing(p); window.scrollTo({ top: 0 }) }}>Editar</button>
                  <button type="button" className="btn btn-soft" disabled={busy} onClick={() => run(() => productsApi.toggle(p.id), 'Actualizado')}>
                    {p.active === false ? 'Activar' : 'Ocultar'}
                  </button>
                  <button type="button" className="btn text-brick" disabled={busy} onClick={() => window.confirm(`¿Borrar «${p.name}»?`) && run(() => productsApi.remove(p.id), 'Borrado')}>
                    Borrar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
