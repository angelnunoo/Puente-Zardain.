'use client'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap py-16 text-center">
      <h1 className="text-3xl font-bold">Algo ha fallado</h1>
      <p className="mt-2 text-muted">Prueba otra vez. Si sigue igual, llámanos al 916 09 53 63.</p>
      <button type="button" className="btn btn-brick mt-5" onClick={reset}>Reintentar</button>
    </div>
  )
}
