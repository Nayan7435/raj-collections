import { STORE } from '../data/store'

function loadScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.body.appendChild(s)
  })
}

export async function payWithRazorpay({ session, order, user, onPaid, onDismiss, onFailed }) {
  const loaded = await loadScript()
  if (!loaded) {
    throw new Error('Payment gateway load nahi hua. Internet check karke dobara try karo.')
  }

  const rzp = new window.Razorpay({
    key: session.keyId,
    amount: session.amount,
    currency: session.currency,
    order_id: session.razorpayOrderId,
    name: STORE.name,
    description: `Order ${order.orderNumber}`,
    prefill: {
      name: order.shippingAddress.name,
      email: user?.email,
      contact: order.shippingAddress.phone,
    },
    theme: { color: '#1f3d36' },
    handler: onPaid,
    modal: { ondismiss: onDismiss },
  })

  if (onFailed) {
    rzp.on('payment.failed', (res) => onFailed(res?.error?.description))
  }

  rzp.open()
}