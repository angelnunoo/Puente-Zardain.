'use client'

import { useState } from 'react'

const WORDS = ['Menú diario', 'Cocina casera', 'Cocido los domingos', 'Arroyomolinos']

export default function Marquee() {
  const [paused, setPaused] = useState(false)
  return (
    <div className="on-dark flex items-center bg-brick text-cream">
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="marquee" style={paused ? { animationPlayState: 'paused' } : undefined}>
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex" aria-hidden={copy === 1}>
              {[...WORDS, ...WORDS].map((w, i) => (
                <li key={i} className="whitespace-nowrap py-3 pl-8 font-serif text-lg italic" aria-hidden={i >= WORDS.length}>
                  {w} <span className="pl-6 text-amber" aria-hidden="true">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" className="h-12 w-12 flex-none text-xs motion-reduce:hidden" aria-pressed={paused} aria-label="Pausar el texto en movimiento" onClick={() => setPaused(!paused)}>
        {paused ? '▶' : '❚❚'}
      </button>
    </div>
  )
}
