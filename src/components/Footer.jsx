import { Link } from 'react-router-dom'
import { STORE } from '../data/store'

const linkClass = 'text-stone-600 hover:text-accent'

export default function Footer() {
  return (
    <footer className="mt-16 border-t bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-brand">{STORE.name}</p>
          <p className="mt-2 text-stone-600">{STORE.tagline}</p>
          <p className="mt-3 text-stone-600">{STORE.phone}</p>
        </div>

        <div>
          <p className="font-semibold">Shop</p>
          <ul className="mt-3 space-y-2">
            <li><Link to="/shop" className={linkClass}>All products</Link></li>
            <li><Link to="/about" className={linkClass}>About us</Link></li>
            <li><Link to="/orders" className={linkClass}>My orders</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-semibold">Help</p>
          <ul className="mt-3 space-y-2">
            <li><Link to="/contact" className={linkClass}>Contact us</Link></li>
            <li><Link to="/shipping-policy" className={linkClass}>Shipping policy</Link></li>
            <li><Link to="/refund-policy" className={linkClass}>Cancellation and refund policy</Link></li>
            <li><Link to="/privacy" className={linkClass}>Privacy policy</Link></li>
            <li><Link to="/terms" className={linkClass}>Terms and conditions</Link></li>
          </ul>
        </div>
      </div>

      <p className="border-t py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} {STORE.name}. All rights reserved.
      </p>
    </footer>
  )
}