import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { STORE } from '../data/store'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const linkClass = ({ isActive }) =>
  isActive ? 'font-semibold text-accent' : 'hover:text-accent'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const [open, setOpen] = useState(false)

  const close = () => setOpen(false)
  const handleLogout = () => {
    close()
    logout()
  }

  const links = (
    <>
      <NavLink to="/" end onClick={close} className={linkClass}>Home</NavLink>
      <NavLink to="/shop" onClick={close} className={linkClass}>Shop</NavLink>
      <NavLink to="/about" onClick={close} className={linkClass}>About</NavLink>

      {user?.role === 'admin' && (
        <NavLink to="/admin" onClick={close} className={linkClass}>Admin</NavLink>
      )}

      {user ? (
        <>
          <NavLink to="/orders" onClick={close} className={linkClass}>Orders</NavLink>
          <NavLink to="/account" onClick={close} className={linkClass}>Hi, {user.name}</NavLink>
          <button onClick={handleLogout} className="text-left hover:text-accent">
            Logout
          </button>
        </>
      ) : (
        <NavLink to="/login" onClick={close} className={linkClass}>Login</NavLink>
      )}
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" onClick={close} className="text-xl font-bold text-brand">
          {STORE.name}
        </Link>

        <div className="flex items-center gap-5 text-sm">
          <div className="hidden items-center gap-6 md:flex">{links}</div>

          <NavLink to="/cart" onClick={close} className={linkClass}>
            Cart ({count})
          </NavLink>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
            className="rounded-lg border px-3 py-1.5 text-lg leading-none md:hidden"
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 text-sm">
            {links}
          </div>
        </div>
      )}
    </header>
  )
}