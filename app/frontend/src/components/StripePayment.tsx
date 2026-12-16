'use client'

import { loadStripe } from '@stripe/stripe-js'
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js'
import { useState } from 'react'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_KEY || '')

function Form({ clientSecret, onPaid }: { clientSecret: string; onPaid: () => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const pay = async () => {
    const card = elements?.getElement(CardElement)
    if (!stripe || !card) return
    setBusy(true)
    setError('')
    const result = await stripe.confirmCardPayment(clientSecret, { payment_method: { card } })
    setBusy(false)
    if (result.paymentIntent?.status === 'succeeded') onPaid()
    else setError(result.error?.message || 'El pago no se ha completado.')
  }

  return (
    <div className="card p-5">
      <h2 className="text-xl font-bold">Pago con tarjeta</h2>
      <div className="input my-4 py-3">
        <CardElement options={{ style: { base: { fontSize: '16px' } } }} />
      </div>
      {error && <p className="alert-error mb-3" role="alert">{error}</p>}
      <button type="button" className="btn btn-brick w-full" disabled={busy} onClick={pay}>
        {busy ? 'Procesando…' : 'Pagar ahora'}
      </button>
    </div>
  )
}

export default function StripePayment(props: { clientSecret: string; onPaid: () => void }) {
  return (
    <Elements stripe={stripePromise}>
      <Form {...props} />
    </Elements>
  )
}
