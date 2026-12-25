import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrder } from '../api'
import { useAuth } from '../context/AuthContext'
import { PAYMENT_LABEL } from '../utils/orderLabels'
import usePageTitle from '../hooks/usePageTitle'

const inr = (n) => '₹' + n.toLocaleString('en-IN')

export default function OrderSuccess() {
  const { id } = useParams()
  const { token } = useAuth()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  usePageTitle('Order Confirmed');

  useEffect(() => {
    let ignore = false
    getOrder(id, token)
      .then((data) => {
        if (!ignore) setOrder(data)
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
  }, [id, token])

  if (loading) {
    return <p className="py-24 text-center text-muted">Loading...</p>
  }

  if (error || !order) {
    return (
      <div className="py-24 text-center">
        <p className="text-accent">{error || 'Order nahi mila.'}</p>
        <Link to="/orders" className="link-line mt-4 inline-block">
          Mere orders dekho
        </Link>
      </div>
    )
  }

  const a = order.shippingAddress

  return (
    <section className="mx-auto max-w-2xl px-4 py-14 md:py-20">
      <div className="flex h-14 w-14 items-center justify-center border border-gold text-2xl text-gold-dark">
        ✓
      </div>
      <h1 className="mt-6 text-4xl text-brand md:text-5xl">Order confirmed</h1>
      <p className="mt-3 text-muted">Thank you, {a.name}. Aapka order place ho gaya hai.</p>

      <div className="mt-10">
        <div className="tape" />
        <div className="border border-t-0 bg-white p-6 text-sm">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted">Order no</dt>
            <dd className="font-medium text-brand">{order.orderNumber}</dd>

            <dt className="text-muted">Payment</dt>
            <dd>{PAYMENT_LABEL[order.paymentMethod]}</dd>

            <dt className="text-muted">Deliver to</dt>
            <dd>
              {a.address}, {a.city}, {a.state} - {a.pincode}
            </dd>

            <dt className="text-muted">Phone</dt>
            <dd>{a.phone}</dd>
          </dl>

          <ul className="mt-6 divide-y border-t">
            {order.items.map((i) => (
              <li key={`${i.product}-${i.size}`} className="flex justify-between gap-3 py-3">
                <span>
                  {i.name}
                  <span className="block text-xs text-muted">
                    Size {i.size}, Qty {i.qty}
                  </span>
                </span>
                <span>{inr(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <p className="flex justify-between border-t pt-4 text-base font-semibold text-brand">
            <span>{order.paymentMethod === 'cod' ? 'Delivery par dena hai' : 'Total'}</span>
            <span>{inr(order.total)}</span>
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/orders" className="btn">
          Mere orders
        </Link>
        <Link to="/shop" className="btn-outline">
          Aur shopping karo
        </Link>
      </div>
    </section>
  )
}