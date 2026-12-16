'use client'

import { useEffect, useState } from 'react'
import { scheduleApi } from '../lib/api'

// Solo se muestra si el backend tiene un horario configurado.
export default function OpenStatus() {
  const [open, setOpen] = useState<boolean | null>(null)
  useEffect(() => {
    let alive = true
    scheduleApi
      .public()
      .then((s) => alive && (s?.regular?.length || s?.special?.length) && setOpen(Boolean(s.isOpenNow)))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  if (open === null) return null
  return (
    <p className="rise inline-flex items-center gap-2 rounded-full bg-night/70 px-4 py-2 text-sm font-bold text-cream">
      <span className={`ping-dot h-2.5 w-2.5 rounded-full ${open ? 'bg-emerald-400 text-emerald-400' : 'bg-amber text-amber'}`} />
      {open ? 'Abierto ahora' : 'Ahora cerrado'}
    </p>
  )
}
