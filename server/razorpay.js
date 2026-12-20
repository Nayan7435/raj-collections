import crypto from 'crypto'
import Razorpay from 'razorpay'

let instance

function getRazorpay() {
  if (!instance) {
    const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay keys .env me nahi hain')
    }
    instance = new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
  }
  return instance
}

// Order ke liye Razorpay ka order banao (ya pehle se bana ho to wahi do)
export async function getCheckoutData(order) {
  const amount = Math.round(order.total * 100)

  if (!order.razorpayOrderId) {
    const rzpOrder = await getRazorpay().orders.create({
      amount,
      currency: 'INR',
      receipt: order.orderNumber,
      notes: { orderId: order._id.toString() },
    })
    order.razorpayOrderId = rzpOrder.id
    await order.save()
  }

  return {
    keyId: process.env.RAZORPAY_KEY_ID,
    razorpayOrderId: order.razorpayOrderId,
    amount,
    currency: 'INR',
  }
}

// Payment ka signature asli hai ya nahi
export function isValidSignature(razorpayOrderId, paymentId, signature) {
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${paymentId}`)
    .digest('hex')

  const a = Buffer.from(expected)
  const b = Buffer.from(String(signature))
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}