'use client'

import { useCallback, useEffect, useState } from 'react'
import PageHead from '../../components/PageHead'
import { Loading } from '../../components/States'
import { scheduleApi } from '../../lib/api'
import { DAY_NAMES, dateTime, PHONE, PHONE_HREF } from '../../lib/format'
import type { PublicSchedule } from '../../lib/types'

export default function SchedulePage() {
  const [data, setData] = useState<PublicSchedule | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    scheduleApi
      .public()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])
  useEffect(load, [load])

  const regular = data?.regular?.filter((w) => w.active) ?? []
  const special = data?.special?.filter((s) => +new Date(s.date) > Date.now() - 86400000) ?? []

  return (
    <>
      <PageHead eyebrow="Cuándo venir" title="Horario">
        Menú diario y, los domingos, cocido.
      </PageHead>
      <div className="wrap max-w-4xl space-y-6 py-8">
        {loading ? (
          <Loading />
        ) : !regular.length && !special.length ? (
          <div className="card rise p-8 text-center">
            <h2 className="text-2xl font-bold">Llámanos para confirmar el horario</h2>
            <p className="mt-2 text-muted">Ahora mismo no podemos mostrarlo aquí.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a className="btn btn-brick" href={PHONE_HREF}>{PHONE}</a>
              <button type="button" className="btn btn-soft" onClick={load}>Reintentar</button>
            </div>
          </div>
        ) : (
          <>
            <p className={`card rise p-5 font-serif text-2xl font-bold ${data?.isOpenNow ? 'text-teal' : 'text-brick'}`}>
              {data?.isOpenNow ? 'Abierto ahora' : 'Cerrado ahora'}
              {!data?.isOpenNow && data?.nextOpenTime && <span className="block font-sans text-sm text-muted">Próxima apertura: {dateTime(data.nextOpenTime)}</span>}
            </p>
            {regular.length > 0 && (
              <ul className="card divide-y divide-line p-2">
                {[1, 2, 3, 4, 5, 6, 0].map((day) => {
                  const windows = regular.filter((w) => w.dayOfWeek === day)
                  return (
                    <li key={day} className="flex flex-wrap justify-between gap-2 p-3">
                      <strong>{DAY_NAMES[day]}</strong>
                      <span className={windows.length ? '' : 'text-muted'}>
                        {windows.length ? windows.map((w) => `${w.openTime} – ${w.closeTime}`).join(' · ') : 'Cerrado'}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
            {special.length > 0 && (
              <div className="card p-5">
                <h2 className="text-xl font-bold">Fechas especiales</h2>
                <ul className="mt-2 space-y-2">
                  {special.map((s) => (
                    <li key={s.id}>
                      <strong>{new Date(s.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}:</strong>{' '}
                      {s.isClosed ? 'Cerrado' : `${s.openTime} – ${s.closeTime}`} {s.note && <span className="text-muted">({s.note})</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
