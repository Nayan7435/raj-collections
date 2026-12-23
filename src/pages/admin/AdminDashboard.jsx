import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminStats } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { STATUS_LABEL, formatDate } from '../../utils/orderLabels'
import usePageTitle from '../../hooks/usePageTitle'

const money = (n) => '₹' + n.toLocaleString('en-IN')

const STATUS_ORDER = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled', 'payment_pending']

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-brand">{value}</p>
      {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
    </div>
  )
}

export default function AdminDashboard() {
  const { token } = useAuth()

  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  usePageTitle('Admin Dashboard');

  useEffect(() => {
    let ignore = false
    getAdminStats(token)
      .then((data) => {
        if (!ignore) setStats(data)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [token])

  if (loading) {
    return <p className="py-24 text-center text-stone-500">Loading...</p>
  }

  if (error || !stats) {
    return <p className="py-24 text-center text-accent">{error || 'Dashboard load nahi hua.'}</p>
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold text-brand">Dashboard</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Total kamai"
          value={money(stats.revenue)}
          hint={`${stats.paidOrders} paid orders`}
        />
        <StatCard label="Aaj ke orders" value={stats.todayOrders} />
        <StatCard
          label="Naye orders"
          value={stats.statusCounts.placed}
          hint="Confirm karne baaki"
        />
        <StatCard label="Products" value={stats.productCount} />
      </div>

      <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-brand">Orders ka status</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {STATUS_ORDER.map((s) => (
            <span key={s} className="rounded-full bg-stone-100 px-4 py-1.5 text-sm">
              {STATUS_LABEL[s]}: <b>{stats.statusCounts[s]}</b>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-brand">Stock kam hai</h2>

          {stats.lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">Sab products ka stock theek hai.</p>
          ) : (
            <ul className="mt-4 divide-y">
              {stats.lowStock.map((p) => (
                <li key={p._id} className="flex items-center gap-3 py-3">
                  <img src={p.image} alt={p.name} className="h-14 w-11 rounded-md object-cover" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-stone-600">
                      {p.low.map((v) => `${v.size}: ${v.stock}`).join(' · ')}
                    </p>
                  </div>
                  <Link
                    to={`/admin/products/${p._id}/edit`}
                    className="text-sm font-medium text-brand underline"
                  >
                    Stock badlo
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand">Haal ke orders</h2>
            <Link to="/admin/orders" className="text-sm underline">
              Sab dekho
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">Abhi koi order nahi aaya.</p>
          ) : (
            <ul className="mt-4 divide-y text-sm">
              {stats.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium">{o.orderNumber}</p>
                    <p className="text-stone-500">
                      {o.user?.name || 'Customer'} · {formatDate(o.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{money(o.total)}</p>
                    <p className="text-stone-500">{STATUS_LABEL[o.orderStatus]}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}