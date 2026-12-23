import { Router } from 'express'
import mongoose from 'mongoose'
import multer from 'multer'
import Order from '../models/Order.js'
import Product, { CATEGORIES } from '../models/Product.js'
import { protect, adminOnly } from '../middleware/auth.js'
import { uploadImage } from '../cloudinary.js'
import { restock } from '../stock.js'

const router = Router()

// Is file ke saare routes: pehle login, phir admin check
router.use(protect, adminOnly)

/* ---------------- Dashboard ---------------- */

const LOW_STOCK = 3
const IST_OFFSET = 5.5 * 60 * 60 * 1000

// Aaj ki shuruaat (India ke hisaab se)
function startOfTodayIST() {
  const shifted = new Date(Date.now() + IST_OFFSET)
  shifted.setUTCHours(0, 0, 0, 0)
  return new Date(shifted.getTime() - IST_OFFSET)
}

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [revenueAgg, statusAgg, todayOrders, products, recentOrders] = await Promise.all([
      Order.aggregate([
        { $match: { paymentStatus: 'paid', orderStatus: { $ne: 'cancelled' } } },
        { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      ]),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
      Order.countDocuments({
        createdAt: { $gte: startOfTodayIST() },
        orderStatus: { $nin: ['cancelled', 'payment_pending'] },
      }),
      Product.find().select('name image variants'),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name'),
    ])

    const statusCounts = {
      payment_pending: 0,
      placed: 0,
      confirmed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    }
    statusAgg.forEach((s) => {
      statusCounts[s._id] = s.count
    })

    const lowStock = products
      .map((p) => ({
        _id: p._id,
        name: p.name,
        image: p.image,
        low: p.variants.filter((v) => v.stock <= LOW_STOCK),
      }))
      .filter((p) => p.low.length > 0)

    res.json({
      revenue: revenueAgg[0]?.revenue || 0,
      paidOrders: revenueAgg[0]?.orders || 0,
      todayOrders,
      productCount: products.length,
      statusCounts,
      lowStock,
      recentOrders,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Dashboard load nahi ho paya' })
  }
})

/* ---------------- Orders ---------------- */

const STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled']

// GET /api/admin/orders?status=placed
router.get('/orders', async (req, res) => {
  const { status } = req.query
  const filter = {}

  if (typeof status === 'string' && STATUSES.includes(status)) {
    filter.orderStatus = status
  }

  try {
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name email')
    res.json(orders)
  } catch (err) {
    res.status(500).json({ message: 'Orders load nahi ho paye' })
  }
})

// PATCH /api/admin/orders/:id/status
router.patch('/orders/:id/status', async (req, res) => {
  const { id } = req.params
  const { status } = req.body

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: 'Galat order id' })
  }
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Galat status' })
  }

  try {
    const order = await Order.findById(id)
    if (!order) {
      return res.status(404).json({ message: 'Order nahi mila' })
    }

    if (order.orderStatus === 'payment_pending') {
      return res.status(400).json({ message: 'Payment abhi pending hai' })
    }
    if (['delivered', 'cancelled'].includes(order.orderStatus)) {
      return res.status(400).json({ message: 'Ye order ab badla nahi ja sakta' })
    }

    // Cancel: stock wapas aata hai
    if (status === 'cancelled') {
      const cancelled = await Order.findOneAndUpdate(
        { _id: id, orderStatus: { $in: ['placed', 'confirmed', 'shipped'] } },
        { orderStatus: 'cancelled' },
        { returnDocument: 'after' }
      )
      if (!cancelled) {
        return res.status(400).json({ message: 'Ye order ab badla nahi ja sakta' })
      }

      await restock(cancelled)
      if (cancelled.paymentStatus === 'paid') {
        console.warn(`REFUND NEEDED: ${cancelled.orderNumber} cancel hua, par payment aa chuki hai`)
      }

      await cancelled.populate('user', 'name email')
      return res.json(cancelled)
    }

    order.orderStatus = status

    // COD me paisa delivery par milta hai
    if (status === 'delivered' && order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid'
    }

    await order.save()
    await order.populate('user', 'name email')
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: 'Status update nahi ho paya' })
  }
})

/* ---------------- Photo upload ---------------- */

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Sirf JPG, PNG ya WebP photo chalegi'))
    }
  },
})

// POST /api/admin/upload  (form field ka naam: image)
router.post('/upload', (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? 'Photo 5 MB se badi hai' : err.message
      return res.status(400).json({ message })
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Photo chuno' })
    }

    try {
      const result = await uploadImage(req.file.buffer)
      res.json({ url: result.secure_url })
    } catch (e) {
      console.error(e)
      res.status(500).json({ message: 'Photo upload nahi ho payi' })
    }
  })
})

/* ---------------- Products ---------------- */

const text = (v) => (typeof v === 'string' ? v.trim() : '')

function parseProduct(body) {
  const b = body || {}
  const name = text(b.name)
  const category = text(b.category)
  const price = Number(b.price)
  const mrp = Number(b.mrp)
  const image = text(b.image)

  if (name.length < 2 || name.length > 100) {
    return { error: 'Product ka naam 2 se 100 akshar ka ho' }
  }
  if (!CATEGORIES.includes(category)) {
    return { error: 'Category galat hai' }
  }
  if (!Number.isInteger(price) || price < 1) {
    return { error: 'Price 1 ya usse zyada ka poora number ho' }
  }
  if (!Number.isInteger(mrp) || mrp < price) {
    return { error: 'MRP price se kam nahi ho sakta' }
  }
  if (!/^https:\/\/\S+$/.test(image)) {
    return { error: 'Photo ka https link chahiye' }
  }

  const input = Array.isArray(b.variants) ? b.variants : []
  if (input.length === 0 || input.length > 12) {
    return { error: 'Kam se kam 1 aur zyada se zyada 12 sizes rakho' }
  }

  const seen = new Set()
  const variants = []
  for (const v of input) {
    const size = text(v?.size)
    const stock = Number(v?.stock)

    if (!size || size.length > 10) {
      return { error: 'Har size 1 se 10 akshar ki ho' }
    }
    if (seen.has(size)) {
      return { error: `${size} size do baar likhi hai` }
    }
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
      return { error: 'Stock 0 ya usse zyada ka poora number ho' }
    }
    seen.add(size)
    variants.push({ size, stock })
  }

  return { data: { name, category, price, mrp, variants, image } }
}

// POST /api/admin/products
router.post('/products', async (req, res) => {
  const { error, data } = parseProduct(req.body)
  if (error) {
    return res.status(400).json({ message: error })
  }

  try {
    const product = await Product.create(data)
    res.status(201).json(product)
  } catch (err) {
    res.status(500).json({ message: 'Product save nahi ho paya' })
  }
})

// PUT /api/admin/products/:id
router.put('/products/:id', async (req, res) => {
  const { id } = req.params

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: 'Galat product id' })
  }

  const { error, data } = parseProduct(req.body)
  if (error) {
    return res.status(400).json({ message: error })
  }

  try {
    const product = await Product.findByIdAndUpdate(id, data, {
      returnDocument: 'after',
      runValidators: true,
    })
    if (!product) {
      return res.status(404).json({ message: 'Product nahi mila' })
    }
    res.json(product)
  } catch (err) {
    res.status(500).json({ message: 'Product update nahi ho paya' })
  }
})

// DELETE /api/admin/products/:id
router.delete('/products/:id', async (req, res) => {
  const { id } = req.params

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: 'Galat product id' })
  }

  try {
    const product = await Product.findByIdAndDelete(id)
    if (!product) {
      return res.status(404).json({ message: 'Product nahi mila' })
    }
    res.json({ message: 'Product hata diya' })
  } catch (err) {
    res.status(500).json({ message: 'Product delete nahi ho paya' })
  }
})

export default router