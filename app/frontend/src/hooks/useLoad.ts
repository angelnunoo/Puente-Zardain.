'use client'

import { useCallback, useEffect, useState } from 'react'

// Carga con estado de error y recarga. `loader` debe ser estable.
export function useLoad<T>(loader: () => Promise<T>, everyMs = 0) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    try {
      setData(await loader())
      setError('')
    } catch (e) {
      setError((e as Error).message)
    }
  }, [loader])

  useEffect(() => {
    reload()
    if (!everyMs) return
    const timer = setInterval(reload, everyMs)
    return () => clearInterval(timer)
  }, [reload, everyMs])

  return { data, error, reload }
}
