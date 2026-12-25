import { useState } from "react";
import { CATEGORIES } from "../data/products";
import useProducts from "../hooks/useProducts";
import ProductCard from "../components/ProductCard";
import usePageTitle from "../hooks/usePageTitle";

export default function Shop() {
  const { products, loading, error } = useProducts();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  const list = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  );

  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);

  usePageTitle('Shop');

  const clearFilters = () => {
    setCategory("All");
    setSearch("");
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <h1 className="text-4xl text-brand md:text-5xl">Shop</h1>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b pb-4">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`border-b pb-1 text-sm transition-colors ${
                category === c
                  ? "border-gold text-brand"
                  : "border-transparent text-muted hover:text-brand"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search kapde..."
            aria-label="Search kapde"
            className="w-44 border-b bg-transparent py-1.5 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-brand"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort"
            className="border bg-white px-3 py-2 text-sm"
          >
            <option value="default">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="aspect-3/4 bg-linen" />
          ))}
        </div>
      )}
      {error && <p className="mt-10 text-center text-accent">{error}</p>}

      {!loading && !error && (
        <>
          <p className="mt-5 text-sm text-muted">{list.length} products</p>

          {list.length === 0 ? (
            <div className="mt-16 text-center">
              <p className="text-muted">Koi product nahi mila.</p>
              <button onClick={clearFilters} className="link-line mt-3 text-sm">
                Filters hatao
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
              {list.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}