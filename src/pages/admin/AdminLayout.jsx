import { NavLink, Outlet } from 'react-router-dom'

const tabClass = ({ isActive }) =>
  `rounded-full px-5 py-2 text-sm font-medium ${
    isActive ? 'bg-brand text-white' : 'bg-stone-100 hover:bg-stone-200'
  }`

export default function AdminLayout() {
  return (
    <div>
      <div className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap gap-3 px-4 py-3">
          <NavLink to="/admin" end className={tabClass}>Dashboard</NavLink>
          <NavLink to="/admin/orders" className={tabClass}>Orders</NavLink>
          <NavLink to="/admin/products" className={tabClass}>Products</NavLink>
        </div>
      </div>
      <Outlet />
    </div>
  )
}