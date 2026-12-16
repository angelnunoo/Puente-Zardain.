import BridgeScene from './BridgeScene'

export default function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="on-dark relative isolate overflow-hidden bg-terradeep text-cream">
      <BridgeScene className="absolute inset-x-0 bottom-0 -z-10 h-24 w-full text-amber/50 sm:h-28" />
      <div className="wrap rise pb-16 pt-10 sm:pb-20 sm:pt-14">
        <p className="eyebrow !text-amber">{eyebrow}</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{title}</h1>
        {children && <div className="mt-3 max-w-xl text-cream/85">{children}</div>}
      </div>
    </header>
  )
}
