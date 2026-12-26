import { Link, NavLink, Outlet } from 'react-router-dom'

const tabClass = ({ isActive }) =>
  `-mb-px border-b-2 py-3 text-sm ${
    isActive
      ? 'border-gold font-medium text-brand'
      : 'border-transparent text-muted hover:text-brand'
  }`

export default function AdminLayout() {
  return (
    <div>
      <div className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-1 px-4">
          <NavLink to="/admin" end className={tabClass}>Dashboard</NavLink>
          <NavLink to="/admin/orders" className={tabClass}>Orders</NavLink>
          <NavLink to="/admin/products" className={tabClass}>Products</NavLink>
          <Link to="/" className="link-line ml-auto text-sm text-muted">
            Store dekho
          </Link>
        </div>
      </div>
      <Outlet />
    </div>
  )
}