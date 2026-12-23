import { Link } from "react-router-dom";
import { STORE } from "../data/store";
import useProducts from "../hooks/useProducts";
import ProductCard from "../components/ProductCard";
import usePageTitle from "../hooks/usePageTitle";

export default function Home() {
  const { products, loading, error } = useProducts();
  const trending = products.slice(0, 4);
  usePageTitle();

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-bold text-brand">
          Welcome to {STORE.name}
        </h1>
        <p className="mt-3 text-stone-600">{STORE.tagline}</p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-brand px-8 py-3 font-medium text-white hover:opacity-90"
        >
          Shop Now
        </Link>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-brand">Trending</h2>
          <Link to="/shop" className="text-sm underline">
            Sab dekho
          </Link>
        </div>

        {loading && <p className="text-stone-500">Loading...</p>}
        {error && <p className="text-accent">{error}</p>}

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {trending.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
