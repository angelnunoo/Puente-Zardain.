// Puente con agua: el motivo de la casa.
const wave = (y: number) => `M-80 ${y} ${'q20 -7 40 0 t40 0 '.repeat(16)}`

export default function BridgeScene({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 440 140" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path fill="currentColor" opacity=".18" d="M0 62Q220 22 440 62V140H400C400 80 310 80 310 140H285C285 62 155 62 155 140H130C130 80 40 80 40 140H0Z" />
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path className="draw" pathLength={1} d="M0 56Q220 16 440 56" />
        <path className="draw" pathLength={1} d="M40 140C40 80 130 80 130 140M155 140C155 62 285 62 285 140M310 140C310 80 400 80 400 140" />
        <path className="waves-slow" opacity=".35" d={wave(122)} />
        <path className="waves" opacity=".7" d={wave(133)} />
      </g>
    </svg>
  )
}
