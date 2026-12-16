import Link from 'next/link'
import { ADDRESS, MAPS_URL, PHONE, PHONE_HREF } from '../lib/format'

export default function SiteFooter() {
  return (
    <footer className="on-dark mt-16 text-cream">
      <div className="arches text-night" aria-hidden="true" style={{ transform: 'scaleY(-1)' }} />
      <div className="bg-night">
        <div className="wrap grid gap-8 py-10 sm:grid-cols-3">
          <div>
            <p className="font-serif text-2xl font-bold">Puente de Zardaín</p>
            <p className="mt-2 text-sm text-cream/75">Bar restaurante de cocina casera en Arroyomolinos.</p>
          </div>
          <div className="text-sm">
            <p className="eyebrow !text-amber">Dónde estamos</p>
            <address className="mt-2 not-italic text-cream/85">{ADDRESS}</address>
            <a className="mt-2 inline-block py-2 font-bold underline" href={MAPS_URL} target="_blank" rel="noopener noreferrer">
              Cómo llegar
            </a>
            <br />
            <a className="inline-block py-2 font-serif text-xl font-bold text-amber" href={PHONE_HREF}>
              {PHONE}
            </a>
          </div>
          <ul className="text-sm font-bold">
            <li><Link className="inline-block py-2 hover:text-amber" href="/menu">La carta</Link></li>
            <li><Link className="inline-block py-2 hover:text-amber" href="/schedule">Horario</Link></li>
            <li><a className="inline-block py-2 hover:text-amber" href="https://www.instagram.com/puentedezardain/" target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a className="inline-block py-2 hover:text-amber" href="https://www.facebook.com/p/Puente-de-Zardain-100057117174950/" target="_blank" rel="noopener noreferrer">Facebook</a></li>
            <li><Link className="inline-block py-2 hover:text-amber" href="/privacy">Privacidad</Link></li>
          </ul>
        </div>
        <p className="wrap border-t border-cream/15 py-4 text-xs text-cream/60">
          Precios con IVA incluido · Precios sujetos a cambios · Consulta al personal por alérgenos
        </p>
      </div>
    </footer>
  )
}
