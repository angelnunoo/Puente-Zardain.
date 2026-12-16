import { Empty } from '../components/States'

export default function NotFound() {
  return (
    <div className="wrap py-12">
      <Empty title="Esta página no existe" href="/" action="Volver al inicio" />
    </div>
  )
}
