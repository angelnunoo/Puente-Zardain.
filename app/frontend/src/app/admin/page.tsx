'use client'

import AdminHead from '../../components/AdminHead'
import { ErrorBox, Loading } from '../../components/States'
import { useToast } from '../../context/ToastContext'
import { useLoad } from '../../hooks/useLoad'
import { kitchenApi } from '../../lib/api'

const STATES = [
  ['open', 'Cocina abierta'],
  ['saturated', 'Con mucho trabajo'],
  ['closed', 'Cocina cerrada'],
] as const

export default function AdminHome() {
  const { data, error, reload } = useLoad(kitchenApi.metrics, 30000)
  const toast = useToast()

  const setStatus = async (status: string) => {
    try {
      await kitchenApi.setStatus(status)
      toast('Estado actualizado')
      reload()
    } catch (e) {
      toast((e as Error).message, 'error')
    }
  }

  return (
    <>
      <AdminHead title="Panel" />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? (
        !error && <Loading />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {([['Pendientes', data.pending], ['En preparación', data.preparing], ['Listos', data.ready], ['Pedidos de hoy', data.deliveredToday]] as const).map(([label, value], i) => (
              <div key={label} className="card rise p-4" style={{ animationDelay: `${i * 70}ms` }}>
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="font-serif text-4xl font-bold text-brick">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
          <div className="card mt-5 p-5">
            <h2 className="text-xl font-bold">Estado de la cocina</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {STATES.map(([value, label]) => (
                <button key={value} type="button" className={`btn ${data.kitchenStatus === value ? 'btn-brick' : 'btn-soft'}`} aria-pressed={data.kitchenStatus === value} onClick={() => setStatus(value)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  )
}
