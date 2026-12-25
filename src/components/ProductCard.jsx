import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const soldOut = product.variants.every((v) => v.stock === 0);

  return (
    <Link to={`/product/${product._id}`} className="group block">
      <div className="relative overflow-hidden bg-linen">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`aspect-3/4 w-full object-cover ${soldOut ? "opacity-50" : ""}`}
        />
        {soldOut && (
          <span className="absolute bottom-0 left-0 bg-brand px-3 py-1.5 text-xs text-paper">
            Sold out
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className="text-xs text-muted">{product.category}</p>
        <p className="mt-1 text-[15px] font-medium text-brand decoration-gold decoration-1 underline-offset-4 group-hover:underline">
          {product.name}
        </p>
        <p className="mt-1.5 text-sm">
          <span className="font-semibold text-brand">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          {off > 0 && (
            <>
              <span className="ml-2 text-muted line-through">
                ₹{product.mrp.toLocaleString("en-IN")}
              </span>
              <span className="ml-2 text-gold-dark">{off}% off</span>
            </>
          )}
        </p>
      </div>
    </Link>
  );
}
