// Solo rutas internas: evita que ?next= mande a otra web.
export function safeNext(search: string, fallback: string) {
  const next = new URLSearchParams(search).get('next')
  return next && /^\/(?![/\\])[\w\-./?=&%#]*$/.test(next) ? next : fallback
}
