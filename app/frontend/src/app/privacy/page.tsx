import type { Metadata } from 'next'
import PageHead from '../../components/PageHead'
import Reveal from '../../components/Reveal'
import { ADDRESS, PHONE, PHONE_HREF } from '../../lib/format'

export const metadata: Metadata = { title: 'Privacidad' }

const SECTIONS = [
  { title: 'Qué datos guardamos', items: ['Al registrarte: nombre, email, teléfono y contraseña (cifrada).', 'Al pedir: los platos, las notas, la forma de pago y, si es a domicilio, la dirección.', 'Tus puntos Zardas y los mensajes del chat de cada pedido.', 'Datos técnicos como la dirección IP, para evitar abusos.'] },
  { title: 'Para qué los usamos', items: ['Para preparar, entregar y cobrar tus pedidos y para que puedas seguirlos.'] },
  { title: 'En tu navegador', items: ['Guardamos el carrito y tu sesión en el almacenamiento local. Al cerrar sesión se borra la sesión.'] },
  { title: 'Tus derechos', items: ['Puedes pedir ver, corregir, descargar o borrar tus datos, u oponerte a su uso.', 'También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).'] },
]

export default function PrivacyPage() {
  return (
    <>
      <PageHead eyebrow="Tus datos" title="Privacidad" />
      <div className="wrap max-w-3xl space-y-4 py-8">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <section className="card p-5">
              <h2 className="text-xl font-bold">{s.title}</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {s.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </section>
          </Reveal>
        ))}
        <section className="card p-5">
          <h2 className="text-xl font-bold">Contacto</h2>
          <p className="mt-2">
            Puente de Zardaín, {ADDRESS}. Teléfono <a className="font-bold underline" href={PHONE_HREF}>{PHONE}</a>.
          </p>
        </section>
      </div>
    </>
  )
}
