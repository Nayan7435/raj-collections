import { STORE } from '../data/store'
import usePageTitle from '../hooks/usePageTitle'

export default function Contact() {
  usePageTitle('Contact Us')
  const whatsapp = STORE.phone.replace(/\D/g, '')

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold text-brand">Contact Us</h1>
      <p className="mt-2 text-stone-600">
        Order, payment ya delivery me koi dikkat ho to humse sampark karo.
      </p>

      <dl className="mt-8 space-y-6 text-stone-700">
        <div>
          <dt className="font-semibold text-brand">Phone</dt>
          <dd className="mt-1">
            <a href={`tel:${STORE.phone.replace(/\s/g, '')}`} className="underline">
              {STORE.phone}
            </a>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-brand">WhatsApp</dt>
          <dd className="mt-1">
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="underline">
              Chat on WhatsApp
            </a>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-brand">Email</dt>
          <dd className="mt-1">
            <a href={`mailto:${STORE.email}`} className="underline">
              {STORE.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-brand">Address</dt>
          <dd className="mt-1">{STORE.address}</dd>
        </div>
        <div>
          <dt className="font-semibold text-brand">Working hours</dt>
          <dd className="mt-1">{STORE.hours}</dd>
        </div>
      </dl>
    </section>
  )
}