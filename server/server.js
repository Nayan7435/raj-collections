import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import mongoose from 'mongoose'
import productRoutes from './routes/productRoutes.js'
import authRoutes from './routes/authRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import webhookRoutes from './routes/webhookRoutes.js'
import { expirePendingOrders } from './stock.js'

// .env ki zaroori cheezein na ho to server start hi nahi hoga
if (!process.env.MONGO_URI) {
  console.error('MONGO_URI .env me nahi hai')
  process.exit(1)
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET kam se kam 32 akshar ka hona chahiye')
  process.exit(1)
}

const app = express()

// Render jaise hosting par request proxy se aati hai. Iske bina sabka IP ek hi dikhega
// aur rate limit sab par ek saath lag jayega.
app.set('trust proxy', 1)

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
console.log('Allowed origins:', allowedOrigins)
app.use(cors({ origin: allowedOrigins }))

// Webhook aaya ya nahi, aur kya jawab gaya, ye Render ke Logs me dikhega
app.use('/api/webhooks/razorpay', (req, res, next) => {
  console.log('Webhook aaya:', req.method, req.originalUrl, req.headers['x-razorpay-event-id'] || '')
  const send = res.json.bind(res)
  res.json = (body) => {
    console.log('Webhook jawab:', res.statusCode, JSON.stringify(body))
    return send(body)
  }
  next()
})

// Webhook ko raw body chahiye (signature check ke liye), isliye express.json() se PEHLE
app.use('/api/webhooks/razorpay', express.raw({ type: 'application/json' }), webhookRoutes)

app.use(express.json({ limit: '10kb' }))

// Render ki health check ke liye (rate limit se pehle)
app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

/* ---------- Rate limits ---------- */

const limiter = (limit, minutes, message, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message },
    ...extra,
  })

// Sab API par: 15 minute me 300 requests
app.use('/api', limiter(300, 15, 'Bahut zyada requests. Thodi der baad try karo.'))

// Login: 15 minute me 10 galat attempts (sahi login gine nahi jate)
app.use(
  '/api/auth/login',
  limiter(10, 15, 'Bahut zyada login attempts. 15 minute baad try karo.', {
    skipSuccessfulRequests: true,
  })
)

// Signup: ek ghante me 5
app.use('/api/auth/register', limiter(5, 60, 'Bahut zyada signup attempts. Ek ghante baad try karo.'))

// Naye orders: 15 minute me 30 (sirf POST gina jata hai)
app.use(
  '/api/orders',
  limiter(30, 15, 'Bahut zyada orders. Thodi der baad try karo.', {
    skip: (req) => req.method !== 'POST',
  })
)

// Photo upload: 15 minute me 30
app.use('/api/admin/upload', limiter(30, 15, 'Bahut zyada uploads. Thodi der baad try karo.'))

/* ---------- Routes ---------- */

app.use('/api/products', productRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/admin', adminRoutes)

// Jo /api route exist nahi karta
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Ye API route nahi hai' })
})

// Aakhri safety net: koi bhi bachi hui error yahan aati hai
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Galat JSON bheja gaya' })
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request bahut badi hai' })
  }
  console.error(err)
  res.status(500).json({ message: 'Server me kuch gadbad hui' })
})

/* ---------- Start ---------- */

const PORT = process.env.PORT || 5000

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected')

    expirePendingOrders().catch(console.error)
    setInterval(() => expirePendingOrders().catch(console.error), 10 * 60 * 1000)

    app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`))
  })
  .catch((err) => {
    console.error('MongoDB connect nahi hua:', err.message)
    process.exit(1)
  })