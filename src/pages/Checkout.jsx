import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { STORE } from '../data/store'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { createOrder, verifyPayment } from '../api'
import { payWithRazorpay } from '../utils/razorpay'
import FormField from '../components/FormFeild'
import usePageTitle from '../hooks/usePageTitle'

const inr = (n) => '₹' + n.toLocaleString('en-IN')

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
      <div className="mx-auto max-w-6xl px-4 py-28 text-center">
        <h1 className="text-4xl text-brand md:text-5xl">Your cart is empty</h1>
        <p className="mt-3 text-muted">Cart khaali hai. Pehle kuch pasand karke jodo.</p>
        <Link to="/shop" className="btn mt-8">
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
      className="mx-auto grid max-w-6xl gap-12 px-4 py-10 md:py-14 lg:grid-cols-[1fr_380px]"
    >
      <div className="space-y-12">
        <h1 className="text-4xl text-brand md:text-5xl">Checkout</h1>

        <section>
          <h2 className="text-2xl text-brand">Delivery details</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
          <h2 className="text-2xl text-brand">Payment</h2>
          <div className="mt-5 space-y-3">
            {[
              ['online', 'Online Payment', 'UPI, Card, NetBanking, Wallet. COD charge nahi lagta.'],
              ['cod', 'Cash on Delivery', `Delivery par cash do (+₹${STORE.codFee} COD charge)`],
            ].map(([value, title, desc]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 border bg-white p-4 transition-colors ${
                  method === value
                    ? 'border-brand ring-1 ring-brand'
                    : 'hover:border-stone-400'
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
                  <span className="block font-medium text-brand">{title}</span>
                  <span className="text-sm text-muted">{desc}</span>
                </span>
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit border bg-white p-6 lg:sticky lg:top-28">
        <h2 className="text-2xl text-brand">Order summary</h2>

        <ul className="mt-5 divide-y text-sm">
          {items.map((i) => (
            <li key={i.key} className="flex items-center gap-3 py-3">
              <img
                src={i.image}
                alt={i.name}
                className="h-16 w-12 shrink-0 bg-linen object-cover"
              />
              <span className="flex-1">
                {i.name}
                <span className="block text-xs text-muted">
                  Size {i.size}, Qty {i.qty}
                </span>
              </span>
              <span>{inr(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-3 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Subtotal</span>
            <span>{inr(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Shipping</span>
            <span>{shipping === 0 ? 'Free' : inr(shipping)}</span>
          </div>
          {codFee > 0 && (
            <div className="flex justify-between">
              <span className="text-muted">COD charge</span>
              <span>{inr(codFee)}</span>
            </div>
          )}
          <div className="flex justify-between border-t pt-4 text-base font-semibold text-brand">
            <span>Total</span>
            <span>{inr(total)}</span>
          </div>
        </div>

        {serverError && (
          <p className="mt-4 border border-accent/30 bg-accent/5 p-3 text-sm text-accent">
            {serverError}
          </p>
        )}

        <button disabled={busy} className="btn mt-6 w-full">
          {busy
            ? 'Please wait...'
            : method === 'cod'
              ? 'Place Order (COD)'
              : `Pay ${inr(total)}`}
        </button>
      </aside>
    </form>
  )
}