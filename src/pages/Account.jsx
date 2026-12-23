import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

export default function Account() {
  const { user, logout } = useAuth()

  usePageTitle('My Account');

  return (
    <section className="mx-auto max-w-xl px-4 py-14">
      <h1 className="text-3xl font-bold text-brand">Mera Account</h1>

      <div className="mt-8 space-y-3 rounded-2xl bg-white p-6 shadow-sm">
        <p>
          <span className="text-stone-500">Naam:</span> {user.name}
        </p>
        <p>
          <span className="text-stone-500">Email:</span> {user.email}
        </p>
        <p>
          <span className="text-stone-500">Type:</span> {user.role}
        </p>
      </div>

      <div className="mt-6 flex gap-3">
        <Link to="/shop" className="rounded-full border border-brand px-6 py-2.5 text-brand">
          Shopping karo
        </Link>
        <button
          onClick={logout}
          className="rounded-full bg-brand px-6 py-2.5 text-white hover:opacity-90"
        >
          Logout
        </button>
      </div>
    </section>
  )
}