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
    <div className="border bg-white p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-display text-4xl text-brand">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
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
    return <p className="py-24 text-center text-muted">Loading...</p>
  }

  if (error || !stats) {
    return <p className="py-24 text-center text-accent">{error || 'Dashboard load nahi hua.'}</p>
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 md:py-14">
      <h1 className="text-4xl text-brand md:text-5xl">Dashboard</h1>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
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

      <div className="mt-8 border bg-white p-5">
        <h2 className="text-2xl text-brand">Orders ka status</h2>
        <div className="mt-4 grid grid-cols-2 gap-px border bg-line sm:grid-cols-3 md:grid-cols-6">
          {STATUS_ORDER.map((s) => (
            <div key={s} className="bg-white p-3">
              <p className="text-xs text-muted">{STATUS_LABEL[s]}</p>
              <p className="mt-1 font-display text-2xl text-brand">{stats.statusCounts[s]}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="border bg-white p-5">
          <h2 className="text-2xl text-brand">Stock kam hai</h2>

          {stats.lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-muted">Sab products ka stock theek hai.</p>
          ) : (
            <ul className="mt-4 divide-y">
              {stats.lowStock.map((p) => (
                <li key={p._id} className="flex items-center gap-3 py-3">
                  <img src={p.image} alt={p.name} className="h-14 w-11 object-cover" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium text-brand">{p.name}</p>
                    <p className="text-muted">
                      {p.low.map((v) => `${v.size}: ${v.stock}`).join(' · ')}
                    </p>
                  </div>
                  <Link
                    to={`/admin/products/${p._id}/edit`}
                    className="link-line text-sm font-medium text-brand"
                  >
                    Stock badlo
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border bg-white p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl text-brand">Haal ke orders</h2>
            <Link to="/admin/orders" className="link-line text-sm text-muted">
              Sab dekho
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-muted">Abhi koi order nahi aaya.</p>
          ) : (
            <ul className="mt-4 divide-y text-sm">
              {stats.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium text-brand">{o.orderNumber}</p>
                    <p className="text-muted">
                      {o.user?.name || 'Customer'} · {formatDate(o.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-brand">{money(o.total)}</p>
                    <p className="text-muted">{STATUS_LABEL[o.orderStatus]}</p>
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