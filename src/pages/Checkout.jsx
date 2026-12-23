import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { STORE } from '../data/store'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { createOrder, verifyPayment } from '../api'
import { payWithRazorpay } from '../utils/razorpay'
import FormField from '../components/FormFeild'
import usePageTitle from '../hooks/usePageTitle'

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const { user, token } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  })
  const [method, setMethod] = useState('online')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  usePageTitle('Checkout');

  if (items.length === 0) {
    return (
      <div className="py-24 text-center">
        <p>Cart khaali hai.</p>
        <Link to="/shop" className="mt-4 inline-block underline">
          Shopping karo
        </Link>
      </div>
    )
  }

  const shipping = subtotal >= STORE.freeShippingAbove ? 0 : STORE.shippingFee
  const codFee = method === 'cod' ? STORE.codFee : 0
  const total = subtotal + shipping + codFee

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Naam daalo'
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) e.phone = '10 digit ka valid mobile number daalo'
    if (form.address.trim().length < 6) e.address = 'Poora address daalo'
    if (!form.city.trim()) e.city = 'City daalo'
    if (!form.state.trim()) e.state = 'State daalo'
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = '6 digit ka pincode daalo'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const goOrders = (notice) =>
    navigate('/orders', { replace: true, state: { notice } })

  const onSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return

    setBusy(true)
    let created = null

    try {
      created = await createOrder(
        {
          items: items.map((i) => ({ productId: i.id, size: i.size, qty: i.qty })),
          shippingAddress: form,
          paymentMethod: method,
        },
        token
      )
      const { order, razorpay } = created

      // Cash on Delivery: order ho gaya
      if (!razorpay) {
        clearCart()
        navigate(`/order-success/${order._id}`, { replace: true })
        return
      }

      // Online payment: popup kholo
      await payWithRazorpay({
        session: razorpay,
        order,
        user,
        onPaid: async (response) => {
          clearCart()
          try {
            await verifyPayment({ orderId: order._id, ...response }, token)
            navigate(`/order-success/${order._id}`, { replace: true })
          } catch {
            goOrders(
              'Payment ho gaya hai, par confirm hone me der lag rahi hai. Thodi der baad Orders page refresh karo.'
            )
          }
        },
        onDismiss: () => {
          clearCart()
          goOrders(
            'Payment complete nahi hui. Order pending hai, "Ab pay karo" dabake payment kar sakte ho.'
          )
        },
        onFailed: (msg) => setServerError(msg || 'Payment fail ho gaya. Dobara try karo.'),
      })
    } catch (err) {
      if (created) {
        clearCart()
        goOrders(err.message + ' Order pending hai, "Ab pay karo" se payment kar sakte ho.')
      } else {
        setServerError(
          err.status === 401 ? 'Session khatam ho gaya. Dobara login karo.' : err.message
        )
        setBusy(false)
      }
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[1fr_360px]"
    >
      <div className="space-y-8">
        <section>
          <h1 className="text-3xl font-bold text-brand">Checkout</h1>
          <h2 className="mt-6 text-xl font-bold text-brand">Delivery Details</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField label="Full Name" name="name" autoComplete="name"
              value={form.name} onChange={onChange} error={errors.name} />
            <FormField label="Mobile Number" name="phone" type="tel" inputMode="numeric"
              maxLength={10} autoComplete="tel"
              value={form.phone} onChange={onChange} error={errors.phone} />
            <div className="sm:col-span-2">
              <FormField label="Address (House no, Area, Landmark)" name="address"
                autoComplete="street-address"
                value={form.address} onChange={onChange} error={errors.address} />
            </div>
            <FormField label="City" name="city" autoComplete="address-level2"
              value={form.city} onChange={onChange} error={errors.city} />
            <FormField label="State" name="state" autoComplete="address-level1"
              value={form.state} onChange={onChange} error={errors.state} />
            <FormField label="Pincode" name="pincode" inputMode="numeric" maxLength={6}
              autoComplete="postal-code"
              value={form.pincode} onChange={onChange} error={errors.pincode} />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-brand">Payment</h2>
          <div className="mt-4 space-y-3">
            {[
              ['online', 'Online Payment', 'UPI, Card, NetBanking, Wallet. COD charge nahi lagta.'],
              ['cod', 'Cash on Delivery', `Delivery par cash do (+₹${STORE.codFee} COD charge)`],
            ].map(([value, title, desc]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-4 ${
                  method === value ? 'border-brand ring-1 ring-brand' : ''
                }`}
              >
                <input
                  type="radio"
                  name="method"
                  checked={method === value}
                  onChange={() => setMethod(value)}
                  className="mt-1 accent-brand"
                />
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="text-sm text-stone-500">{desc}</span>
                </span>
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-xl font-bold text-brand">Order Summary</h2>

        <ul className="mt-4 divide-y text-sm">
          {items.map((i) => (
            <li key={i.key} className="flex justify-between gap-3 py-2">
              <span>
                {i.name} ({i.size}) × {i.qty}
              </span>
              <span>₹{i.price * i.qty}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
          </div>
          {codFee > 0 && (
            <div className="flex justify-between">
              <span>COD charge</span>
              <span>₹{codFee}</span>
            </div>
          )}
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
        </div>

        {serverError && (
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>
        )}

        <button
          disabled={busy}
          className="mt-5 w-full rounded-full bg-brand py-3 font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {busy
            ? 'Please wait...'
            : method === 'cod'
              ? 'Place Order (COD)'
              : `Pay ₹${total}`}
        </button>
      </aside>
    </form>
  )
}