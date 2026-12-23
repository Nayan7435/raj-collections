import { useEffect, useState } from "react";
import { getAdminOrders, updateOrderStatus } from "../../api";
import { useAuth } from "../../context/AuthContext";
import usePageTitle from "../../hooks/usePageTitle";
import {
  PAYMENT_LABEL,
  STATUS_LABEL,
  formatDate,
} from "../../utils/orderLabels";

const STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"];
const FILTERS = ["all", ...STATUSES];

export default function AdminOrders() {
  const { token } = useAuth();

  const [filter, setFilter] = useState("all");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

  usePageTitle('Admin Orders');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    getAdminOrders(filter === "all" ? "" : filter, token)
      .then((data) => {
        if (!ignore) setOrders(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [filter, token]);

  const changeStatus = async (id, status) => {
    setSavingId(id);
    setError("");
    try {
      const updated = await updateOrderStatus(id, status, token);
      setOrders((prev) =>
        filter !== "all" && updated.orderStatus !== filter
          ? prev.filter((o) => o._id !== id)
          : prev.map((o) => (o._id === id ? updated : o)),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold text-brand">Admin: Orders</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-1.5 text-sm ${
              filter === f
                ? "border-brand bg-brand text-white"
                : "bg-white hover:border-brand"
            }`}
          >
            {f === "all" ? "Sab" : STATUS_LABEL[f]}
          </button>
        ))}
      </div>

      {loading && (
        <p className="mt-10 text-center text-stone-500">Loading...</p>
      )}
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && orders.length === 0 && !error && (
        <p className="mt-10 text-center text-stone-500">Koi order nahi mila.</p>
      )}

      <div className="mt-6 space-y-5">
        {orders.map((o) => {
          const a = o.shippingAddress;
          const locked = ["payment_pending", "delivered", "cancelled"].includes(
            o.orderStatus,
          );

          return (
            <article key={o._id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="text-sm">
                  <p className="font-semibold">{o.orderNumber}</p>
                  <p className="text-stone-500">{formatDate(o.createdAt)}</p>
                  <p className="mt-1 text-stone-500">
                    Account: {o.user?.name || "Deleted user"} (
                    {o.user?.email || "-"})
                  </p>
                </div>

                <label className="text-sm">
                  <span className="mr-2 text-stone-500">Status</span>
                  <select
                    value={o.orderStatus}
                    disabled={locked || savingId === o._id}
                    onChange={(e) => changeStatus(o._id, e.target.value)}
                    className="rounded-lg border bg-white px-3 py-1.5 disabled:opacity-60"
                  >
                    {(STATUSES.includes(o.orderStatus)
                      ? STATUSES
                      : [o.orderStatus, ...STATUSES]
                    ).map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="mt-4 rounded-lg bg-stone-50 p-3 text-sm">
                <p className="font-medium">
                  {a.name} · {a.phone}
                </p>
                <p className="text-stone-600">
                  {a.address}, {a.city}, {a.state} - {a.pincode}
                </p>
              </div>

              <ul className="mt-3 divide-y text-sm">
                {o.items.map((i) => (
                  <li
                    key={`${i.product}-${i.size}`}
                    className="flex justify-between gap-3 py-2"
                  >
                    <span>
                      {i.name} ({i.size}) × {i.qty}
                    </span>
                    <span>₹{i.price * i.qty}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap justify-between gap-2 border-t pt-3 text-sm">
                <span className="text-stone-600">
                  {PAYMENT_LABEL[o.paymentMethod]} ·{" "}
                  {o.paymentStatus === "paid" ? "Paid" : "Payment pending"}
                </span>
                <span className="font-semibold">Total: ₹{o.total}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
