import 'dotenv/config'
import mongoose from 'mongoose'

const DEFAULT_STOCK = 10

await mongoose.connect(process.env.MONGO_URI)

const col = mongoose.connection.collection('products')
const docs = await col.find({ variants: { $exists: false } }).toArray()

for (const d of docs) {
  const sizes = Array.isArray(d.sizes) ? d.sizes : []
  await col.updateOne(
    { _id: d._id },
    {
      $set: { variants: sizes.map((size) => ({ size, stock: DEFAULT_STOCK })) },
      $unset: { sizes: '' },
    }
  )
}

console.log(`${docs.length} products update hue (har size ka stock ${DEFAULT_STOCK})`)
await mongoose.disconnect()