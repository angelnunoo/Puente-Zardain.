'use client'

import AdminHead from '../../../components/AdminHead'
import { ErrorBox, Loading } from '../../../components/States'
import { useToast } from '../../../context/ToastContext'
import { useLoad } from '../../../hooks/useLoad'
import { incidentsApi } from '../../../lib/api'
import { dateTime } from '../../../lib/format'

const TYPES: Record<string, string> = {
  ORDER_LATE: 'Pedido con retraso',
  WRONG_ORDER: 'Pedido equivocado',
  QUALITY_ISSUE: 'Calidad',
  MISSING_ITEM: 'Falta un plato',
  OTHER: 'Otro',
}
const STATUSES = [['OPEN', 'Abierta'], ['IN_PROGRESS', 'En curso'], ['RESOLVED', 'Resuelta'], ['CLOSED', 'Cerrada']] as const

export default function AdminIncidents() {
  const { data, error, reload } = useLoad(incidentsApi.list)
  const toast = useToast()

  const change = async (id: string, status: string) => {
    try {
      await incidentsApi.setStatus(id, status)
      toast('Incidencia actualizada')
      reload()
    } catch (e) {
      toast((e as Error).message, 'error')
    }
  }

  return (
    <>
      <AdminHead title="Incidencias" />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? (
        !error && <Loading />
      ) : !data.incidents?.length ? (
        <p className="card p-8 text-center text-muted">No hay incidencias.</p>
      ) : (
        <ul className="space-y-3">
          {data.incidents.map((i) => (
            <li key={i.id} className="card rise p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">{TYPES[i.type] ?? i.type}</h2>
                <select aria-label="Estado de la incidencia" className="input !w-auto" value={i.status ?? (i.resolved ? 'RESOLVED' : 'OPEN')} onChange={(e) => change(i.id, e.target.value)}>
                  {STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <p className="mt-1 break-words">{i.description}</p>
              <p className="mt-2 break-words text-sm text-muted">{i.user?.name} {i.user?.phone} · {dateTime(i.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
