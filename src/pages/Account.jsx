import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

export default function Account() {
  const { user, logout } = useAuth()

  usePageTitle('My Account');

  return (
    <section className="mx-auto max-w-xl px-4 py-14 md:py-20">
      <h1 className="text-4xl text-brand md:text-5xl">Mera account</h1>

      <dl className="mt-10 grid gap-x-6 gap-y-4 border bg-white p-6 text-sm sm:grid-cols-[6rem_1fr]">
        <dt className="text-muted">Naam</dt>
        <dd className="font-medium text-brand">{user.name}</dd>

        <dt className="text-muted">Email</dt>
        <dd>{user.email}</dd>

        <dt className="text-muted">Type</dt>
        <dd className="capitalize">{user.role}</dd>
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/orders" className="btn-outline">
          Mere orders
        </Link>
        <Link to="/shop" className="btn-outline">
          Shopping karo
        </Link>
        <button onClick={logout} className="btn">
          Logout
        </button>
      </div>
    </section>
  )
}