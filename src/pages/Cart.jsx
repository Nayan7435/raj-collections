import { Link } from "react-router-dom";
import { STORE } from "../data/store";
import { useCart } from "../context/CartContext";
import usePageTitle from "../hooks/usePageTitle";

const inr = (n) => "₹" + n.toLocaleString("en-IN");

export default function Cart() {
  const { items, subtotal, updateQty, removeItem, clearCart } = useCart();

  usePageTitle("Your Cart");

  const handleClear = () => {
    if (window.confirm("Are you sure you want to empty the cart?")) {
      clearCart();
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-28 text-center">
        <h1 className="text-4xl text-brand md:text-5xl">Your cart is empty</h1>
        <p className="mt-3 text-muted">Pick something you like and it will show up here.</p>
        <Link to="/shop" className="btn mt-8">
          Continue shopping
        </Link>
      </div>
    );
  }

  const shipping = subtotal >= STORE.freeShippingAbove ? 0 : STORE.shippingFee;
  const total = subtotal + shipping;
  const remaining = STORE.freeShippingAbove - subtotal;
  const progress = Math.min(100, Math.round((subtotal / STORE.freeShippingAbove) * 100));

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-4 py-10 md:py-14 lg:grid-cols-[1fr_380px]">
      <div>
        <div className="flex items-end justify-between gap-4">
          <h1 className="text-4xl text-brand md:text-5xl">Your cart</h1>
          <button
            onClick={handleClear}
            className="text-sm text-muted underline decoration-gold decoration-1 underline-offset-4 transition-colors hover:text-brand"
          >
            Empty cart
          </button>
        </div>

        <ul className="mt-8 divide-y border-y">
          {items.map((i) => (
            <li key={i.key} className="flex gap-4 py-6 sm:gap-6">
              <Link to={`/product/${i.id}`} className="shrink-0">
                <img
                  src={i.image}
                  alt={i.name}
                  className="h-32 w-24 bg-linen object-cover sm:h-40 sm:w-30"
                />
              </Link>

              <div className="flex flex-1 flex-col">
                <Link
                  to={`/product/${i.id}`}
                  className="font-medium text-brand decoration-gold decoration-1 underline-offset-4 hover:underline"
                >
                  {i.name}
                </Link>
                <p className="mt-1 text-sm text-muted">Size: {i.size}</p>
                <p className="mt-1 text-sm text-muted">{inr(i.price)} each</p>

                <div className="mt-auto flex items-center gap-5 pt-4">
                  <div className="inline-flex items-center border">
                    <button
                      onClick={() => updateQty(i.key, i.qty - 1)}
                      className="h-9 w-9 transition-colors hover:bg-linen"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm">{i.qty}</span>
                    <button
                      onClick={() => updateQty(i.key, i.qty + 1)}
                      disabled={i.qty >= 10}
                      className="h-9 w-9 transition-colors hover:bg-linen disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(i.key)}
                    className="text-sm text-muted underline decoration-gold decoration-1 underline-offset-4 transition-colors hover:text-brand"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <p className="font-semibold text-brand">{inr(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
      </div>

      <aside className="h-fit border bg-white p-6 lg:sticky lg:top-28">
        <h2 className="text-2xl text-brand">Order summary</h2>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Subtotal</span>
            <span>{inr(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Shipping</span>
            <span>{shipping === 0 ? "Free" : inr(shipping)}</span>
          </div>
          <div className="flex justify-between border-t pt-4 text-base font-semibold text-brand">
            <span>Total</span>
            <span>{inr(total)}</span>
          </div>
        </div>

        <div className="mt-6">
          <div className="h-1 bg-linen">
            <div className="h-1 bg-gold" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted">
            {shipping > 0
              ? `Add ${inr(remaining)} more to get free shipping.`
              : "You have free shipping on this order."}
          </p>
        </div>

        <Link to="/checkout" className="btn mt-6 w-full">
          Checkout
        </Link>
        <Link to="/shop" className="link-line mt-4 block text-center text-sm text-muted">
          Continue shopping
        </Link>
      </aside>
    </section>
  );
}