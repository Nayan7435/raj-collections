import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'

export default function NotFound() {
  usePageTitle('Page nahi mila')

  return (
    <section className="px-4 py-24 text-center">
      <p className="text-6xl font-bold text-brand">404</p>
      <p className="mt-3 text-stone-600">Ye page exist nahi karta.</p>
      <Link
        to="/shop"
        className="mt-6 inline-block rounded-full bg-brand px-8 py-3 font-medium text-white hover:opacity-90"
      >
        Shop par jao
      </Link>
    </section>
  )
}