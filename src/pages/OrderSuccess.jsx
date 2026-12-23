import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrder } from '../api'
import { useAuth } from '../context/AuthContext'
import { PAYMENT_LABEL } from '../utils/orderLabels'
import usePageTitle from '../hooks/usePageTitle'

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
    return <p className="py-24 text-center text-stone-500">Loading...</p>
  }

  if (error || !order) {
    return (
      <div className="py-24 text-center">
        <p className="text-accent">{error || 'Order nahi mila.'}</p>
        <Link to="/orders" className="mt-4 inline-block underline">
          Mere orders dekho
        </Link>
      </div>
    )
  }

  const a = order.shippingAddress

  return (
    <section className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
        ✓
      </div>
      <h1 className="mt-6 text-3xl font-bold text-brand">Order Confirmed!</h1>
      <p className="mt-2 text-stone-600">Thank you, {a.name}. Aapka order place ho gaya hai.</p>

      <div className="mt-8 space-y-1 rounded-2xl bg-white p-5 text-left text-sm shadow-sm">
        <p><b>Order No:</b> {order.orderNumber}</p>
        <p><b>Payment:</b> {PAYMENT_LABEL[order.paymentMethod]}</p>
        <p>
          <b>Deliver to:</b> {a.address}, {a.city}, {a.state} - {a.pincode}
        </p>
        <p><b>Phone:</b> {a.phone}</p>

        <ul className="mt-3 divide-y border-t pt-2">
          {order.items.map((i) => (
            <li key={`${i.product}-${i.size}`} className="flex justify-between gap-3 py-2">
              <span>
                {i.name} ({i.size}) × {i.qty}
              </span>
              <span>₹{i.price * i.qty}</span>
            </li>
          ))}
        </ul>

        <p className="border-t pt-3 text-base font-semibold">
          {order.paymentMethod === 'cod'
            ? `Delivery par dena hai: ₹${order.total}`
            : `Total: ₹${order.total}`}
        </p>
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/orders" className="rounded-full bg-brand px-6 py-3 font-medium text-white">
          Mere orders
        </Link>
        <Link to="/shop" className="rounded-full border border-brand px-6 py-3 font-medium text-brand">
          Aur shopping karo
        </Link>
      </div>
    </section>
  )
}