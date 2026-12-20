import { STATUS_LABEL } from '../utils/orderLabels'

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered']

export default function OrderProgress({ status }) {
  if (status === 'cancelled') {
    return <p className="text-sm font-medium text-accent">Order cancel ho gaya</p>
  }

  if (status === 'payment_pending') {
    return <p className="text-sm font-medium text-amber-700">Payment baaki hai</p>
  }

  const current = STEPS.indexOf(status)

  return (
    <ol className="flex items-center text-xs">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 items-center last:flex-none">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
              i <= current ? 'bg-brand text-white' : 'bg-stone-200 text-stone-500'
            }`}
          >
            {i + 1}
          </span>
          <span
            className={`ml-2 hidden sm:inline ${
              i <= current ? 'font-medium text-brand' : 'text-stone-500'
            }`}
          >
            {STATUS_LABEL[s]}
          </span>
          {i < STEPS.length - 1 && (
            <span
              className={`mx-2 h-0.5 flex-1 ${i < current ? 'bg-brand' : 'bg-stone-200'}`}
            />
          )}
        </li>
      ))}
    </ol>
  )
}