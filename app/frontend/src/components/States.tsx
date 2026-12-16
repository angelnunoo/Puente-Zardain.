import Link from 'next/link'

export function Loading({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="space-y-3" role="status">
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="shimmer h-20 rounded-2xl" />
      ))}
    </div>
  )
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="alert-error flex flex-wrap items-center justify-between gap-3" role="alert">
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-brick" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  )
}

export function Empty({ title, children, href, action }: { title: string; children?: React.ReactNode; href?: string; action?: string }) {
  return (
    <div className="card rise p-8 text-center">
      <svg className="steam mx-auto h-20 w-24 text-terra" viewBox="0 0 100 90" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
        <path d="M35 40q-10-10 0-18t0-16" />
        <path d="M50 40q-10-10 0-18t0-16" />
        <path d="M65 40q-10-10 0-18t0-16" />
        <path style={{ strokeDasharray: 'none', animation: 'none' }} d="M18 50h64q-2 32-32 32T18 50Z" />
      </svg>
      <h2 className="mt-3 text-2xl font-bold">{title}</h2>
      {children && <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>}
      {href && action && (
        <Link href={href} className="btn btn-brick mt-5">
          {action}
        </Link>
      )}
    </div>
  )
}
