import Image from 'next/image'
import Link from 'next/link'
import BridgeScene from '../components/BridgeScene'
import Marquee from '../components/Marquee'
import OpenStatus from '../components/OpenStatus'
import Reveal from '../components/Reveal'
import { CARTA } from '../lib/carta'
import { money, MAPS_URL, PHONE, PHONE_HREF } from '../lib/format'
import { STATIC_MENU } from '../lib/menu'

const HIGHLIGHTS = ['Oreja a la plancha', 'Callos', 'Croquetas de jamón', 'Hamburguesa Zardaín', 'Solomillo de cerdo y torta del Casar', 'Sándwich Zardaín de pollo']

export default function Home() {
  const dishes = CARTA.flatMap((c) => c.items).filter((i) => HIGHLIGHTS.includes(i.name))

  return (
    <>
      <section className="on-dark relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-night text-cream">
        <Image src="/comedor.png" alt="Comedor de Puente de Zardaín" fill priority sizes="100vw" className="kenburns -z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/20" />
        <BridgeScene className="absolute inset-x-0 bottom-0 -z-10 h-32 w-full text-amber/60 sm:h-44" />
        <div className="wrap pb-36 pt-16 sm:pb-48">
          <OpenStatus />
          <p className="eyebrow rise mt-4 !text-amber">Bar restaurante · Arroyomolinos</p>
          <h1 className="mt-3 text-5xl font-bold leading-[1.02] sm:text-7xl lg:text-8xl">
            <span className="rise block" style={{ animationDelay: '.12s' }}>Puente de</span>
            <em className="rise block text-amber" style={{ animationDelay: '.26s' }}>Zardaín</em>
          </h1>
          <p className="rise mt-4 max-w-md text-lg" style={{ animationDelay: '.4s' }}>Menú diario de cocina casera y cocido los domingos.</p>
          <div className="rise mt-6 flex flex-wrap gap-3" style={{ animationDelay: '.52s' }}>
            <Link href="/menu" className="btn btn-amber">Ver la carta</Link>
            <a href="#donde" className="btn btn-outline">Dónde estamos</a>
          </div>
        </div>
      </section>

      <Marquee />

      <section className="wrap py-16">
        <Reveal>
          <p className="eyebrow">De la carta</p>
          <h2 className="mt-2 text-4xl font-bold sm:text-5xl">¿Qué te apetece <em className="text-brick">hoy?</em></h2>
        </Reveal>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STATIC_MENU.map((c, i) => (
            <li key={c.id} className="min-w-0 last:col-span-2">
              <Reveal delay={(i % 4) * 90} className="h-full">
                <Link href={`/menu#${c.id}`} className="card card-hover group flex h-full flex-col items-center gap-2 px-2 py-5 text-center">
                  <span className="text-5xl transition duration-300 group-hover:-rotate-12 group-hover:scale-125" aria-hidden="true">{c.icon}</span>
                  <span className="max-w-full break-words font-serif text-sm font-bold min-[400px]:text-base sm:text-lg">{c.name}</span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal className="mt-10">
          <div className="on-dark rounded-3xl bg-terradeep p-5 text-cream sm:p-10">
            <h3 className="text-2xl font-bold text-amber">Algunos platos</h3>
            <ul className="mt-4 grid gap-x-10 gap-y-4 md:grid-cols-2">
              {dishes.map((d) => (
                <li key={d.name} className="min-w-0">
                  <p className="flex items-baseline gap-2">
                    <span className="min-w-0 font-serif text-lg">{d.name}</span>
                    <span className="dots !border-cream/25" />
                    <span className="whitespace-nowrap font-bold text-amber">{money(d.variants[0]?.price)}</span>
                  </p>
                  {d.description && <p className="text-sm text-cream/70">{d.description}</p>}
                </li>
              ))}
            </ul>
            <Link href="/menu" className="btn btn-amber mt-6">Ver la carta completa</Link>
          </div>
        </Reveal>
      </section>

      <div className="arches text-night" aria-hidden="true" />
      <section id="cocido" className="on-dark relative scroll-mt-16 overflow-hidden bg-night py-16 text-cream">
        {[['6%', '12%', 34], ['90%', '8%', 22], ['48%', '4%', 16], ['94%', '70%', 40], ['4%', '82%', 22]].map(([left, top, size], i) => (
          <span key={i} aria-hidden="true" className="float absolute rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffe2a3,#d99a3d)] opacity-60" style={{ left, top, width: size, height: size, animationDelay: `${-i}s` }} />
        ))}
        <div className="wrap relative grid items-center gap-10 md:grid-cols-2">
          <Reveal>
            <figure className="relative">
              <Image src="/cocido.png" alt="Imagen ilustrativa de un cocido" width={1152} height={768} sizes="(min-width: 768px) 50vw, 100vw" className="h-auto w-full rounded-3xl shadow-2xl transition duration-500 hover:scale-[1.02]" />
              <svg className="steam pointer-events-none absolute left-[62%] top-[14%] h-40 w-24 text-white/80" viewBox="0 0 100 120" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" aria-hidden="true">
                <path d="M25 115C5 90 45 75 25 50C10 32 35 22 28 5" />
                <path d="M52 115C32 88 72 72 52 48C35 28 62 20 54 2" />
                <path d="M78 115C58 92 98 78 78 55C64 38 86 28 80 12" />
              </svg>
              <figcaption className="mt-2 text-xs text-cream/60">Imagen ilustrativa</figcaption>
            </figure>
          </Reveal>
          <Reveal delay={150}>
            <p className="eyebrow !text-amber">Los domingos</p>
            <h2 className="mt-2 text-5xl font-bold sm:text-6xl">Domingo de <em className="text-amber">cocido</em></h2>
            <p className="mt-4 text-lg text-cream/85">El domingo servimos cocido en Puente de Zardaín. Entre semana, pregunta por el menú del día.</p>
            <a href={PHONE_HREF} className="btn btn-amber mt-6">Llamar al {PHONE}</a>
          </Reveal>
        </div>
      </section>

      <section id="donde" className="wrap scroll-mt-20 pt-16">
        <Reveal>
          <div className="card relative overflow-hidden p-6 sm:p-10">
            <BridgeScene className="absolute -right-10 bottom-0 h-32 w-2/3 text-terra/25" />
            <p className="eyebrow">Dónde estamos</p>
            <h2 className="mt-2 text-4xl font-bold">Ven a vernos</h2>
            <address className="mt-3 text-lg not-italic">Calle del Potro, 3<br />28939 Arroyomolinos, Madrid</address>
            <div className="relative mt-5 flex flex-wrap gap-3">
              <a className="btn btn-brick" href={MAPS_URL} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
              <a className="btn btn-soft" href={PHONE_HREF}>{PHONE}</a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
