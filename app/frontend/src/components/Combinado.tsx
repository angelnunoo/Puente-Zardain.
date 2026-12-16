'use client'

import { useState } from 'react'
import { COMBINADO_BLOQUES } from '../lib/carta'

export default function Combinado({ onAdd }: { onAdd?: (choice: string) => void }) {
  const [choice, setChoice] = useState(() => COMBINADO_BLOQUES.map((b) => b.options[0]!))
  const extra = choice.some((c) => c.includes('+'))

  return (
    <div className="card p-4 sm:p-6">
      <div className="space-y-4">
        {COMBINADO_BLOQUES.map((block, i) => (
          <fieldset key={block.title} className="min-w-0">
            <legend className="mb-2 font-serif text-lg font-bold">{block.title}</legend>
            <div className="flex flex-wrap gap-2">
              {block.options.map((option) => (
                <label key={option} className="cursor-pointer">
                  <input
                    type="radio"
                    name={`combinado-${i}`}
                    className="peer sr-only"
                    checked={choice[i] === option}
                    onChange={() => setChoice(choice.map((c, j) => (j === i ? option : c)))}
                  />
                  <span className="inline-flex min-h-[40px] items-center rounded-full border border-line bg-cream px-4 text-sm font-bold transition hover:-translate-y-0.5 peer-checked:border-brick peer-checked:bg-brick peer-checked:text-cream peer-focus-visible:ring-4 peer-focus-visible:ring-amber">
                    {option}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <p className="mt-4 rounded-xl bg-creamdeep p-3 text-sm" aria-live="polite">
        Tu plato: <strong>{choice.map((c) => c.replace(/ \+.*$/, '')).join(' + ')}</strong>
      </p>
      {onAdd &&
        (extra ? (
          <p className="alert-info mt-3">El suplemento de ternera no se puede cobrar online: pídelo en el local o por teléfono.</p>
        ) : (
          <button type="button" className="btn btn-brick mt-3 w-full sm:w-auto" onClick={() => onAdd(choice.join(' + '))}>
            Añadir combinado
          </button>
        ))}
    </div>
  )
}
