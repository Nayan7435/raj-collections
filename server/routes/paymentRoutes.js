import { Router } from 'express'
import mongoose from 'mongoose'
import Order from '../models/Order.js'
import { protect } from '../middleware/auth.js'
import { getCheckoutData, isValidSignature } from '../razorpay.js'

const router = Router()

router.use(protect)

const isOwner = (order, user) =>
  order && order.user.toString() === user._id.toString()

// POST /api/payments/:id/session -> pending order ke liye payment dobara shuru karo
router.post('/:id/session', async (req, res) => {
  const { id } = req.params

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: 'Galat order id' })
  }

  try {
    const order = await Order.findById(id)

    if (!isOwner(order, req.user)) {
      return res.status(404).json({ message: 'Order nahi mila' })
    }

    if (
      order.paymentMethod !== 'online' ||
      order.paymentStatus === 'paid' ||
      order.orderStatus === 'cancelled'
    ) {
      return res.status(400).json({ message: 'Is order ke liye payment nahi ho sakti' })
    }

    res.json(await getCheckoutData(order))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Payment shuru nahi ho paya' })
  }
})

// POST /api/payments/verify -> payment ke baad signature check
router.post('/verify', async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

  const allText = [orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature].every(
    (v) => typeof v === 'string' && v.length > 0
  )
  if (!allText || !mongoose.isObjectIdOrHexString(orderId)) {
    return res.status(400).json({ message: 'Payment details galat hain' })
  }

  try {
    const order = await Order.findById(orderId)

    if (!isOwner(order, req.user)) {
      return res.status(404).json({ message: 'Order nahi mila' })
    }

    // Pehle se verify ho chuka ho to wahi order wapas do
    if (order.paymentStatus === 'paid') {
      return res.json(order)
    }

    if (order.paymentMethod !== 'online' || order.razorpayOrderId !== razorpay_order_id) {
      return res.status(400).json({ message: 'Payment details is order se match nahi karti' })
    }

    if (!isValidSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res.status(400).json({ message: 'Payment verify nahi ho paya' })
    }

    order.paymentStatus = 'paid'
    order.razorpayPaymentId = razorpay_payment_id
    if (order.orderStatus === 'payment_pending') {
      order.orderStatus = 'placed'
    }
    await order.save()

    res.json(order)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Payment verify nahi ho paya' })
  }
})

export default router