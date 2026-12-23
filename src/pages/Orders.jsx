import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cancelOrder, getMyOrders, getPaymentSession, verifyPayment } from '../api'
import { useAuth } from '../context/AuthContext'
import OrderProgress from '../components/OrderProgress'
import { payWithRazorpay } from '../utils/razorpay'
import { PAYMENT_LABEL, STATUS_LABEL, formatDate } from '../utils/orderLabels'
import usePageTitle from '../hooks/usePageTitle'

export default function Orders() {
  const { token, user } = useAuth()
  const location = useLocation()
  const notice = location.state?.notice

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)

  usePageTitle('My Orders');

  useEffect(() => {
    let ignore = false
    getMyOrders(token)
      .then((data) => {
        if (!ignore) setOrders(data)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [token])

  const replaceOrder = (updated) =>
    setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)))

  const handleCancel = async (id) => {
    if (!window.confirm('Pakka ye order cancel karna hai?')) return

    setActionError('')
    setBusyId(id)
    try {
      replaceOrder(await cancelOrder(id, token))
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handlePay = async (order) => {
    setActionError('')
    setBusyId(order._id)
    try {
      const session = await getPaymentSession(order._id, token)
      await payWithRazorpay({
        session,
        order,
        user,
        onPaid: async (response) => {
          try {
            replaceOrder(await verifyPayment({ orderId: order._id, ...response }, token))
          } catch (err) {
            setActionError(err.message)
          }
          setBusyId(null)
        },
        onDismiss: () => setBusyId(null),
        onFailed: (msg) => setActionError(msg || 'Payment fail ho gaya. Dobara try karo.'),
      })
    } catch (err) {
      setActionError(err.message)
      setBusyId(null)
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-brand">Mere Orders</h1>

      {notice && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{notice}</p>
      )}
      {actionError && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{actionError}</p>
      )}

      {loading && <p className="mt-10 text-center text-stone-500">Loading...</p>}
      {error && <p className="mt-10 text-center text-accent">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="mt-16 text-center">
          <p className="text-stone-600">Abhi tak koi order nahi hai.</p>
          <Link to="/shop" className="mt-4 inline-block underline">
            Shopping karo
          </Link>
        </div>
      )}

      <div className="mt-6 space-y-5">
        {orders.map((o) => {
          const paid = o.paymentStatus === 'paid'
          const canPay = o.orderStatus === 'payment_pending'
          const canCancel = ['placed', 'payment_pending'].includes(o.orderStatus) && !paid
          const paidOnline = o.paymentMethod === 'online' && paid && o.orderStatus === 'placed'

          return (
            <article key={o._id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-semibold">{o.orderNumber}</p>
                  <p className="text-stone-500">{formatDate(o.createdAt)}</p>
                </div>
                <span className="rounded-full bg-brand/10 px-3 py-1 font-medium text-brand">
                  {STATUS_LABEL[o.orderStatus]}
                </span>
              </div>

              <div className="mt-4">
                <OrderProgress status={o.orderStatus} />
              </div>

              <ul className="mt-4 divide-y text-sm">
                {o.items.map((i) => (
                  <li key={`${i.product}-${i.size}`} className="flex gap-3 py-3">
                    <img src={i.image} alt={i.name} className="h-16 w-14 rounded-lg object-cover" />
                    <div className="flex-1">
                      <p className="font-medium">{i.name}</p>
                      <p className="text-stone-500">
                        Size: {i.size} · Qty: {i.qty}
                      </p>
                    </div>
                    <p className="font-semibold">₹{i.price * i.qty}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm">
                <span className="text-stone-600">
                  {PAYMENT_LABEL[o.paymentMethod]}
                  {paid ? ' · Paid' : ''}
                </span>
                <span className="font-semibold">Total: ₹{o.total}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                {canPay && (
                  <button
                    onClick={() => handlePay(o)}
                    disabled={busyId === o._id}
                    className="rounded-full bg-brand px-6 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
                  >
                    {busyId === o._id ? 'Please wait...' : `Ab pay karo (₹${o.total})`}
                  </button>
                )}
                {canCancel && (
                  <button
                    onClick={() => handleCancel(o._id)}
                    disabled={busyId === o._id}
                    className="text-sm text-stone-500 underline disabled:opacity-60"
                  >
                    Order cancel karo
                  </button>
                )}
                {paidOnline && (
                  <p className="text-xs text-stone-500">
                    Cancel ya refund ke liye humse contact karo.
                  </p>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}