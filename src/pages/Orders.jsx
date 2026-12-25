import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cancelOrder, getMyOrders, getPaymentSession, verifyPayment } from '../api'
import { useAuth } from '../context/AuthContext'
import OrderProgress from '../components/OrderProgress'
import { payWithRazorpay } from '../utils/razorpay'
import { PAYMENT_LABEL, STATUS_LABEL, formatDate } from '../utils/orderLabels'
import usePageTitle from '../hooks/usePageTitle'

const inr = (n) => '₹' + n.toLocaleString('en-IN')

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
    <section className="mx-auto max-w-4xl px-4 py-10 md:py-14">
      <h1 className="text-4xl text-brand md:text-5xl">Mere orders</h1>

      {notice && (
        <p className="mt-6 border border-gold/40 bg-gold/10 p-3 text-sm text-gold-dark">
          {notice}
        </p>
      )}
      {actionError && (
        <p className="mt-4 border border-accent/30 bg-accent/5 p-3 text-sm text-accent">
          {actionError}
        </p>
      )}

      {loading && <p className="mt-10 text-center text-muted">Loading...</p>}
      {error && <p className="mt-10 text-center text-accent">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="mt-16 text-center">
          <p className="text-2xl text-brand">Abhi tak koi order nahi hai</p>
          <p className="mt-2 text-muted">Pehla order karte hi wo yahan dikhega.</p>
          <Link to="/shop" className="btn mt-6">
            Shopping karo
          </Link>
        </div>
      )}

      <div className="mt-8 space-y-6">
        {orders.map((o) => {
          const paid = o.paymentStatus === 'paid'
          const canPay = o.orderStatus === 'payment_pending'
          const canCancel = ['placed', 'payment_pending'].includes(o.orderStatus) && !paid
          const paidOnline = o.paymentMethod === 'online' && paid && o.orderStatus === 'placed'

          return (
            <article key={o._id} className="border bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-brand">{o.orderNumber}</p>
                  <p className="mt-0.5 text-muted">{formatDate(o.createdAt)}</p>
                </div>
                <span
                  className={`bg-linen px-3 py-1 text-sm font-medium ${
                    o.orderStatus === 'cancelled' ? 'text-accent' : 'text-brand'
                  }`}
                >
                  {STATUS_LABEL[o.orderStatus]}
                </span>
              </div>

              <div className="mt-6">
                <OrderProgress status={o.orderStatus} />
              </div>

              <ul className="mt-6 divide-y border-t text-sm">
                {o.items.map((i) => (
                  <li key={`${i.product}-${i.size}`} className="flex gap-4 py-4">
                    <img
                      src={i.image}
                      alt={i.name}
                      className="h-20 w-16 shrink-0 bg-linen object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-brand">{i.name}</p>
                      <p className="mt-1 text-muted">
                        Size {i.size}, Qty {i.qty}
                      </p>
                    </div>
                    <p className="font-semibold text-brand">{inr(i.price * i.qty)}</p>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm">
                <span className="text-muted">
                  {PAYMENT_LABEL[o.paymentMethod]}
                  {paid && <span className="ml-2 text-gold-dark">Paid</span>}
                </span>
                <span className="text-base font-semibold text-brand">Total {inr(o.total)}</span>
              </div>

              {(canPay || canCancel || paidOnline) && (
                <div className="mt-5 flex flex-wrap items-center gap-5">
                  {canPay && (
                    <button
                      onClick={() => handlePay(o)}
                      disabled={busyId === o._id}
                      className="btn px-6 py-2.5"
                    >
                      {busyId === o._id ? 'Please wait...' : `Ab pay karo (${inr(o.total)})`}
                    </button>
                  )}
                  {canCancel && (
                    <button
                      onClick={() => handleCancel(o._id)}
                      disabled={busyId === o._id}
                      className="text-sm text-muted underline decoration-gold decoration-1 underline-offset-4 transition-colors hover:text-brand disabled:opacity-60"
                    >
                      Order cancel karo
                    </button>
                  )}
                  {paidOnline && (
                    <p className="text-xs text-muted">
                      Cancel ya refund ke liye humse{' '}
                      <Link to="/contact" className="link-line">contact karo</Link>.
                    </p>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}