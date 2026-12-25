import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { STORE } from "../data/store";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const linkClass = ({ isActive }) =>
  `text-sm transition-colors ${
    isActive
      ? "text-brand underline decoration-gold decoration-1 underline-offset-8"
      : "text-muted hover:text-brand"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const handleLogout = () => {
    close();
    logout();
  };

  const mainLinks = (
    <>
      <NavLink to="/shop" onClick={close} className={linkClass}>
        Shop
      </NavLink>
      <NavLink to="/about" onClick={close} className={linkClass}>
        About
      </NavLink>
      <NavLink to="/contact" onClick={close} className={linkClass}>
        Contact
      </NavLink>
    </>
  );

  const accountLinks = user ? (
    <>
      {user.role === "admin" && (
        <NavLink to="/admin" onClick={close} className={linkClass}>
          Admin
        </NavLink>
      )}
      <NavLink to="/orders" onClick={close} className={linkClass}>
        Orders
      </NavLink>
      <NavLink to="/account" onClick={close} className={linkClass}>
        Hi, {user.name.split(" ")[0]}
      </NavLink>
      <button
        type="button"
        onClick={handleLogout}
        className="text-left text-sm text-muted transition-colors hover:text-brand"
      >
        Logout
      </button>
    </>
  ) : (
    <NavLink to="/login" onClick={close} className={linkClass}>
      Login
    </NavLink>
  );

  return (
    <>
      <div className="bg-brand px-4 py-2 text-center text-xs text-paper">
        Free shipping on orders above ₹{STORE.freeShippingAbove}
      </div>

      <header className="sticky top-0 z-40 border-b bg-paper/95 backdrop-blur">
        <nav className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4 py-4">
          <div>
            <div className="hidden items-center gap-8 md:flex">{mainLinks}</div>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
              aria-expanded={open}
              className="-ml-2 p-2 md:hidden"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                {open ? (
                  <path d="M5 5l12 12M17 5L5 17" />
                ) : (
                  <path d="M3 7h16M3 15h16" />
                )}
              </svg>
            </button>
          </div>

          <Link
            to="/"
            onClick={close}
            className="font-display text-2xl text-brand md:text-3xl"
          >
            {STORE.name}
          </Link>

          <div className="flex items-center justify-end gap-6">
            <div className="hidden items-center gap-6 md:flex">
              {accountLinks}
            </div>
            <NavLink to="/cart" onClick={close} className={linkClass}>
              Cart ({count})
            </NavLink>
          </div>
        </nav>

        {open && (
          <div className="border-t md:hidden">
            <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6">
              {mainLinks}
              {accountLinks}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
