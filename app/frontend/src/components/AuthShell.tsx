import BridgeScene from './BridgeScene'

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="wrap py-8 sm:py-14">
      <div className="card rise mx-auto max-w-md overflow-hidden">
        <div className="on-dark relative bg-terradeep px-6 pb-16 pt-8 text-center text-cream">
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-cream/80">{subtitle}</p>
          <BridgeScene className="absolute inset-x-0 bottom-0 h-14 w-full text-amber/70" />
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}
