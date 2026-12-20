import 'dotenv/config'
import crypto from 'crypto'

const razorpayOrderId = process.argv[2]
const bad = process.argv[3] === 'bad'

if (!razorpayOrderId) {
  console.log('Use: npm run test-webhook -- order_XXXXXXXX [bad]')
  process.exit(1)
}

const body = JSON.stringify({
  event: 'order.paid',
  payload: {
    order: { entity: { id: razorpayOrderId } },
    payment: { entity: { id: 'pay_TEST' + Date.now(), order_id: razorpayOrderId } },
  },
})

const signature = bad
  ? 'nakli_signature'
  : crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest('hex')

const res = await fetch(
  `http://localhost:${process.env.PORT || 5000}/api/webhooks/razorpay`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Razorpay-Signature': signature },
    body,
  }
)

console.log(res.status, await res.text())