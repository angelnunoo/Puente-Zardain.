'use client'

import { useCallback, useState } from 'react'
import AdminHead from '../../../components/AdminHead'
import { ErrorBox, Loading } from '../../../components/States'
import { useLoad } from '../../../hooks/useLoad'
import { analyticsApi } from '../../../lib/api'
import { money, PAYMENT_LABEL } from '../../../lib/format'

export default function AdminAnalytics() {
  const [range, setRange] = useState({ startDate: '', endDate: '' })
  const loader = useCallback(
    () => analyticsApi.dashboard(new URLSearchParams(Object.entries(range).filter(([, v]) => v)).toString()),
    [range],
  )
  const { data, error, reload } = useLoad<any>(loader)
  const top: any[] = data?.topProducts ?? []
  const max = Math.max(1, ...top.map((p) => p.quantity ?? 0))

  return (
    <>
      <AdminHead title="Analítica">
        <div className="flex flex-wrap gap-2">
          {(['startDate', 'endDate'] as const).map((key) => (
            <label key={key} className="label">
              {key === 'startDate' ? 'Desde' : 'Hasta'}
              <input type="date" className="input mt-1 !w-auto" value={range[key]} onChange={(e) => setRange({ ...range, [key]: e.target.value })} />
            </label>
          ))}
        </div>
      </AdminHead>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? (
        !error && <Loading />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['Pedidos', data.overview?.totalOrders ?? 0],
              ['Ingresos', money(data.overview?.totalRevenue ?? 0)],
              ['Ticket medio', money(data.overview?.averageOrderValue ?? 0)],
              ['Clientes', data.overview?.totalUsers ?? 0],
            ].map(([label, value]) => (
              <div key={label} className="card rise min-w-0 p-4">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="break-words font-serif text-2xl font-bold text-brick sm:text-3xl">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <section className="card min-w-0 p-5">
              <h2 className="text-xl font-bold">Platos más pedidos</h2>
              {!top.length && <p className="mt-2 text-muted">Sin datos en este periodo.</p>}
              <ul className="mt-3 space-y-3">
                {top.map((p, i) => (
                  <li key={p.name ?? i}>
                    <p className="flex justify-between gap-3 text-sm"><span>{p.name}</span><strong>{p.quantity}</strong></p>
                    <span className="rise mt-1 block h-2 rounded-full bg-amber" style={{ width: `${(100 * (p.quantity ?? 0)) / max}%` }} />
                  </li>
                ))}
              </ul>
            </section>
            <section className="card min-w-0 p-5">
              <h2 className="text-xl font-bold">Formas de pago</h2>
              <ul className="mt-3 space-y-2">
                {!Object.keys(data.paymentStats ?? {}).length && <li className="text-muted">Sin datos en este periodo.</li>}
                {Object.entries(data.paymentStats ?? {}).map(([method, value]) => (
                  <li key={method} className="flex justify-between gap-3"><span>{PAYMENT_LABEL[method] ?? method}</span><strong>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</strong></li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  )
}
