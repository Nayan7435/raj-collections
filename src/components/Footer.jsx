import { Link } from "react-router-dom";
import { STORE } from "../data/store";

const linkClass = "text-paper/70 transition-colors hover:text-paper";

export default function Footer() {
  return (
    <footer className="mt-24 bg-brand text-paper">
      <div className="tape" />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 text-sm md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-3xl">{STORE.name}</p>
          <p className="mt-3 max-w-xs text-paper/70">{STORE.tagline}</p>
        </div>

        <div className="md:col-span-2">
          <p className="font-medium">Shop</p>
          <ul className="mt-4 space-y-3">
            <li>
              <Link to="/shop" className={linkClass}>
                All products
              </Link>
            </li>
            <li>
              <Link to="/about" className={linkClass}>
                About us
              </Link>
            </li>
            <li>
              <Link to="/orders" className={linkClass}>
                My orders
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="font-medium">Help</p>
          <ul className="mt-4 space-y-3">
            <li>
              <Link to="/contact" className={linkClass}>
                Contact us
              </Link>
            </li>
            <li>
              <Link to="/shipping-policy" className={linkClass}>
                Shipping
              </Link>
            </li>
            <li>
              <Link to="/refund-policy" className={linkClass}>
                Returns and refunds
              </Link>
            </li>
            <li>
              <Link to="/privacy" className={linkClass}>
                Privacy
              </Link>
            </li>
            <li>
              <Link to="/terms" className={linkClass}>
                Terms
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="font-medium">Visit or call</p>
          <ul className="mt-4 space-y-3 text-paper/70">
            <li>{STORE.phone}</li>
            <li>{STORE.email}</li>
            <li>{STORE.address}</li>
            <li>{STORE.hours}</li>
          </ul>
        </div>
      </div>

      <p className="border-t border-paper/15 py-5 text-center text-xs text-paper/60">
        © {new Date().getFullYear()} {STORE.name}
      </p>
    </footer>
  );
}
