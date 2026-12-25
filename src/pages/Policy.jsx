import { Link } from 'react-router-dom'
import { POLICIES } from '../data/policies'
import usePageTitle from '../hooks/usePageTitle'

export default function Policy({ slug }) {
  const policy = POLICIES[slug]
  usePageTitle(policy.title)

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold text-brand">{policy.title}</h1>
      <p className="mt-2 text-sm text-stone-500">Last updated: {policy.updated}</p>

      {policy.sections.map((s) => (
        <div key={s.heading} className="mt-8">
          <h2 className="text-xl font-semibold text-brand">{s.heading}</h2>
          {s.body.map((text, i) => (
            <p key={i} className="mt-2 text-stone-700">
              {text}
            </p>
          ))}
        </div>
      ))}

      <p className="mt-10 text-sm text-stone-600">
        Questions?{' '}
        <Link to="/contact" className="underline">
          Contact us
        </Link>
        .
      </p>
    </section>
  )
}