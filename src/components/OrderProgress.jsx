import { STATUS_LABEL } from '../utils/orderLabels'

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered']

export default function OrderProgress({ status }) {
  if (status === 'cancelled') {
    return <p className="text-sm font-medium text-accent">Order cancel ho gaya</p>
  }

  if (status === 'payment_pending') {
    return <p className="text-sm font-medium text-gold-dark">Payment baaki hai</p>
  }

  const current = STEPS.indexOf(status)

  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === current ? 'step' : undefined}>
          <div
            className={`h-1 ${
              i < current ? 'bg-brand' : i === current ? 'bg-gold' : 'bg-line'
            }`}
          />
          <p
            className={`mt-2 text-xs ${
              i <= current ? 'font-medium text-brand' : 'text-muted'
            }`}
          >
            {STATUS_LABEL[s]}
          </p>
        </li>
      ))}
    </ol>
  )
}