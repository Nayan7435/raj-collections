import Product from './models/Product.js'
import Order from './models/Order.js'

// Order ke items ka stock wapas karo
export async function restock(order) {
  await Promise.all(
    order.items.map((i) =>
      Product.updateOne(
        { _id: i.product, 'variants.size': i.size },
        { $inc: { 'variants.$.stock': i.qty } }
      )
    )
  )
}

// Stock ghatao. Ek bhi item ka stock kam pade to jo ghataya tha wo wapas karke fail batao.
export async function reserveStock(items) {
  const done = []

  for (const i of items) {
    const res = await Product.updateOne(
      {
        _id: i.product,
        variants: { $elemMatch: { size: i.size, stock: { $gte: i.qty } } },
      },
      { $inc: { 'variants.$.stock': -i.qty } }
    )

    if (res.modifiedCount !== 1) {
      await restock({ items: done })
      return { ok: false, failed: i }
    }
    done.push(i)
  }

  return { ok: true }
}

// Jo online order bahut der se payment_pending hain, unhe cancel karke stock wapas do
export async function expirePendingOrders(minutes = 60) {
  const cutoff = new Date(Date.now() - minutes * 60 * 1000)
  const stale = await Order.find({
    orderStatus: 'payment_pending',
    createdAt: { $lt: cutoff },
  })

  let count = 0
  for (const o of stale) {
    const cancelled = await Order.findOneAndUpdate(
      { _id: o._id, orderStatus: 'payment_pending' },
      { orderStatus: 'cancelled' },
      { returnDocument: 'after' }
    )
    if (cancelled) {
      await restock(cancelled)
      count++
    }
  }

  if (count) console.log(`${count} purane pending order cancel hue, stock wapas aaya`)
}