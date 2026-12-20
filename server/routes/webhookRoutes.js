import crypto from 'crypto'
import { Router } from 'express'
import Order from '../models/Order.js'

const router = Router()

function isValidWebhook(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!secret || typeof signature !== 'string') return false

  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

// POST /api/webhooks/razorpay
router.post('/', async (req, res) => {
  // req.body yahan RAW (Buffer) hai, kyunki signature raw body par banti hai
  if (!isValidWebhook(req.body, req.headers['x-razorpay-signature'])) {
    return res.status(400).send('Invalid signature')
  }

  let event
  try {
    event = JSON.parse(req.body.toString('utf8'))
  } catch {
    return res.status(400).send('Bad payload')
  }

  const handled = ['order.paid', 'payment.captured'].includes(event.event)
  const razorpayOrderId =
    event.payload?.order?.entity?.id || event.payload?.payment?.entity?.order_id
  const paymentId = event.payload?.payment?.entity?.id

  // Jo event hume chahiye nahi, uspar bas 200 do (warna Razorpay baar-baar bhejta rahega)
  if (!handled || !razorpayOrderId) {
    return res.json({ ok: true })
  }

  try {
    const order = await Order.findOne({ razorpayOrderId })

    if (!order || order.paymentStatus === 'paid') {
      return res.json({ ok: true })
    }

    order.paymentStatus = 'paid'
    order.razorpayPaymentId = paymentId
    if (order.orderStatus === 'payment_pending') {
      order.orderStatus = 'placed'
    }
    await order.save()

    if (order.orderStatus === 'cancelled') {
      console.warn(`REFUND NEEDED: ${order.orderNumber} cancel tha, par payment aa gayi (${paymentId})`)
    }

    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    // 500 dene par Razorpay thodi der baad dobara bhejta hai
    res.status(500).send('Server error')
  }
})

export default router