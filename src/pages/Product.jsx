import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { STORE } from "../data/store";
import useProduct from "../hooks/useProduct";
import usePageTitle from "../hooks/usePageTitle";
import { useCart } from "../context/CartContext";

export default function Product() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { product, loading, error: fetchError } = useProduct(id);
  usePageTitle(product ? product.name : "Product");

  const [size, setSize] = useState(null);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);

  if (loading) {
    return <p className="py-24 text-center text-muted">Loading...</p>;
  }

  if (fetchError) {
    return (
      <p className="py-24 text-center text-accent">
        Server se connect nahi ho paya. Thodi der baad try karo.
      </p>
    );
  }

  if (!product) {
    return (
      <div className="py-24 text-center">
        <p>Product nahi mila.</p>
        <Link to="/shop" className="link-line mt-4 inline-block">
          Shop par wapas jao
        </Link>
      </div>
    );
  }

  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const soldOut = product.variants.every((v) => v.stock === 0);
  const selected = product.variants.find((v) => v.size === size);

  const handleAdd = () => {
    if (!size) {
      setError(true);
      return;
    }
    setError(false);
    addToCart(product, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 4000);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <p className="text-sm text-muted">
        <Link to="/shop" className="hover:text-brand">
          Shop
        </Link>
        <span className="mx-2">/</span>
        {product.category}
      </p>

      <div className="mt-8 grid gap-12 md:grid-cols-2">
        <div className="relative isolate">
          <div className="absolute inset-0 -z-10 hidden translate-x-3 translate-y-3 border border-gold/60 md:block" />
          <img
            src={product.image}
            alt={product.name}
            className="aspect-3/4 w-full bg-linen object-cover"
          />
        </div>

        <div className="md:pt-4">
          <h1 className="text-4xl leading-tight text-brand md:text-5xl">
            {product.name}
          </h1>

          <p className="mt-5 text-xl">
            <span className="font-semibold text-brand">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {off > 0 && (
              <>
                <span className="ml-3 text-base text-muted line-through">
                  ₹{product.mrp.toLocaleString("en-IN")}
                </span>
                <span className="ml-3 text-base text-gold-dark">
                  {off}% off
                </span>
              </>
            )}
          </p>

          <p className="mt-9 text-sm font-medium text-brand">Size chuno</p>
          <div className="tape mt-2 w-full" />
          <div className="mt-4 flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const out = v.stock === 0;
              return (
                <button
                  key={v.size}
                  type="button"
                  disabled={out}
                  onClick={() => {
                    setSize(v.size);
                    setError(false);
                  }}
                  className={`min-w-14 border px-4 py-2.5 text-sm transition-colors ${
                    out
                      ? "cursor-not-allowed border-line text-muted/60 line-through"
                      : size === v.size
                        ? "border-brand bg-brand text-paper"
                        : "border-line bg-white text-ink hover:border-brand"
                  }`}
                >
                  {v.size}
                </button>
              );
            })}
          </div>

          {selected && selected.stock <= 5 && (
            <p className="mt-3 text-sm text-gold-dark">
              Sirf {selected.stock} bache hain
            </p>
          )}
          {error && (
            <p className="mt-3 text-sm text-accent">Pehle size select karo.</p>
          )}

          <button
            type="button"
            onClick={handleAdd}
            disabled={soldOut}
            className="btn mt-8 w-full md:w-auto md:min-w-64"
          >
            {soldOut ? "Sold out" : "Add to Cart"}
          </button>

          {added && (
            <p className="mt-3 text-sm text-gold-dark">
              Cart me add ho gaya.{" "}
              <Link to="/cart" className="link-line">
                Cart dekho
              </Link>
            </p>
          )}

          <ul className="mt-12 space-y-3 border-t pt-6 text-sm text-muted">
            <li>Free shipping on orders above ₹{STORE.freeShippingAbove}</li>
            <li>Pay online or choose Cash on Delivery</li>
            <li>
              Read our{" "}
              <Link to="/refund-policy" className="link-line">
                return policy
              </Link>{" "}
              and{" "}
              <Link to="/shipping-policy" className="link-line">
                shipping details
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
