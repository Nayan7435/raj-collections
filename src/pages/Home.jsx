import { Link } from "react-router-dom";
import { STORE } from "../data/store";
import useProducts from "../hooks/useProducts";
import usePageTitle from "../hooks/usePageTitle";
import ProductCard from "../components/ProductCard";

const PROMISES = [
  {
    title: "Free shipping",
    text: `On orders above ₹${STORE.freeShippingAbove}.`,
  },
  { title: "Pay your way", text: "Pay online or choose Cash on Delivery." },
  {
    title: "Easy returns",
    text: "Our return policy is simple and written down.",
    to: "/refund-policy",
  },
];

export default function Home() {
  usePageTitle();
  const { products, loading, error } = useProducts();

  const list = products || [];
  const hero = list[0];
  const trending = list.slice(0, 4);

  const [first, second] = STORE.tagline.split(",");

  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 md:grid-cols-12 md:items-center md:pt-20">
        <div className="md:col-span-7">
          <h1 className="text-5xl leading-[1.02] text-brand sm:text-6xl md:text-7xl">
            {second ? (
              <>
                {first.trim()},<br />
                {second.trim()}
              </>
            ) : (
              STORE.tagline
            )}
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted">
            Men, Women aur Kids ke kapde, seedhe humare shop se. Online payment
            ya Cash on Delivery, jo aapko pasand.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link to="/shop" className="btn">
              Shop karo
            </Link>
            <Link to="/about" className="link-line text-sm">
              Hamare baare me
            </Link>
          </div>
        </div>

        <div className="md:col-span-5">
          {hero ? (
            <>
              <Link
                to={`/product/${hero._id}`}
                className="relative isolate block"
              >
                <div className="absolute inset-0 -z-10 hidden translate-x-3 translate-y-3 border border-gold/60 md:block" />
                <img
                  src={hero.image}
                  alt={hero.name}
                  className="aspect-3/4 w-full bg-linen object-cover"
                />
              </Link>
              <div className="mt-5 flex items-baseline justify-between text-sm">
                <span className="font-medium text-brand">{hero.name}</span>
                <span className="text-muted">
                  ₹{hero.price.toLocaleString("en-IN")}
                </span>
              </div>
            </>
          ) : (
            <div className="aspect-3/4 bg-linen" />
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <div className="tape" />
      </div>

      <section className="border-b">
        <div className="mx-auto grid max-w-6xl divide-y px-4 md:grid-cols-3 md:divide-x md:divide-y-0">
          {PROMISES.map((p) => (
            <div
              key={p.title}
              className="py-7 md:px-8 md:first:pl-0 md:last:pr-0"
            >
              <p className="font-medium text-brand">{p.title}</p>
              <p className="mt-1 text-sm text-muted">
                {p.to ? (
                  <Link to={p.to} className="link-line">
                    {p.text}
                  </Link>
                ) : (
                  p.text
                )}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-4xl text-brand">Trending abhi</h2>
          <Link to="/shop" className="link-line text-sm">
            Poori collection
          </Link>
        </div>

        {error ? (
          <p className="text-sm text-accent">
            Products load nahi ho paye. Thodi der baad dobara try karo.
          </p>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-3/4 bg-linen" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {trending.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
