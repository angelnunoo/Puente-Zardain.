'use client'

import { useState } from 'react'
import AdminHead from '../../../components/AdminHead'
import { ErrorBox, Loading } from '../../../components/States'
import { useToast } from '../../../context/ToastContext'
import { useLoad } from '../../../hooks/useLoad'
import { scheduleApi } from '../../../lib/api'
import { DAY_NAMES } from '../../../lib/format'

export default function AdminSchedule() {
  const { data, error, reload } = useLoad(scheduleApi.admin)
  const [closed, setClosed] = useState(true)
  const toast = useToast()

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action()
      toast('Horario guardado')
      await reload()
    } catch (e) {
      toast((e as Error).message, 'error')
    }
  }

  const addWindow = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    run(() =>
      scheduleApi.createWindow({
        dayOfWeek: Number(f.get('day')),
        shift: Number(f.get('shift')),
        openTime: String(f.get('open')),
        closeTime: String(f.get('close')),
        active: true,
      }),
    )
  }

  const addSpecial = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const note = String(f.get('note')).trim()
    run(() =>
      scheduleApi.createSpecial({
        date: String(f.get('date')),
        isClosed: closed,
        ...(closed ? {} : { openTime: String(f.get('open')), closeTime: String(f.get('close')) }),
        ...(note ? { note } : {}),
      }),
    )
  }

  return (
    <>
      <AdminHead title="Horarios" />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {!data ? (
        !error && <Loading />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section className="card min-w-0 p-5">
            <h2 className="text-xl font-bold">Semana</h2>
            <ul className="my-3 divide-y divide-line">
              {!data.regular.length && <li className="py-2 text-muted">Sin turnos configurados.</li>}
              {data.regular.map((w) => (
                <li key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span>
                    <strong>{DAY_NAMES[w.dayOfWeek]}</strong> · {w.shift === 1 ? 'Comida' : 'Cena'} · {w.openTime}–{w.closeTime}
                    {!w.active && <em className="text-muted"> (pausado)</em>}
                  </span>
                  <span className="flex gap-1">
                    <button type="button" className="btn btn-soft" onClick={() => run(() => scheduleApi.updateWindow(w.id, { active: !w.active }))}>{w.active ? 'Pausar' : 'Activar'}</button>
                    <button type="button" className="btn text-brick" onClick={() => window.confirm('¿Borrar este turno?') && run(() => scheduleApi.deleteWindow(w.id))}>Borrar</button>
                  </span>
                </li>
              ))}
            </ul>
            <form onSubmit={addWindow} className="grid grid-cols-2 gap-3 border-t border-line pt-3">
              <label className="label">Día<select className="input mt-1" name="day">{DAY_NAMES.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label>
              <label className="label">Turno<select className="input mt-1" name="shift"><option value={1}>Comida</option><option value={2}>Cena</option></select></label>
              <label className="label">Abre<input className="input mt-1" type="time" name="open" required /></label>
              <label className="label">Cierra<input className="input mt-1" type="time" name="close" required /></label>
              <button className="btn btn-brick col-span-2">Añadir turno</button>
            </form>
          </section>
          <section className="card min-w-0 p-5">
            <h2 className="text-xl font-bold">Fechas especiales</h2>
            <ul className="my-3 divide-y divide-line">
              {!data.special.length && <li className="py-2 text-muted">No hay fechas especiales.</li>}
              {data.special.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span><strong>{new Date(s.date).toLocaleDateString('es-ES', { timeZone: 'UTC' })}</strong> · {s.isClosed ? 'Cerrado' : `${s.openTime}–${s.closeTime}`} {s.note}</span>
                  <button type="button" className="btn text-brick" onClick={() => window.confirm('¿Borrar esta fecha?') && run(() => scheduleApi.deleteSpecial(s.id))}>Borrar</button>
                </li>
              ))}
            </ul>
            <form onSubmit={addSpecial} className="grid grid-cols-2 gap-3 border-t border-line pt-3">
              <label className="label col-span-2">Fecha<input className="input mt-1" type="date" name="date" required /></label>
              <label className="col-span-2 flex min-h-[40px] items-center gap-2 font-bold"><input type="checkbox" className="h-5 w-5" checked={closed} onChange={(e) => setClosed(e.target.checked)} />Cerrado todo el día</label>
              {!closed && (
                <>
                  <label className="label">Abre<input className="input mt-1" type="time" name="open" required /></label>
                  <label className="label">Cierra<input className="input mt-1" type="time" name="close" required /></label>
                </>
              )}
              <label className="label col-span-2">Nota<input className="input mt-1" name="note" /></label>
              <button className="btn btn-brick col-span-2">Añadir fecha</button>
            </form>
          </section>
        </div>
      )}
    </>
  )
}
