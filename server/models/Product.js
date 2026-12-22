import mongoose from 'mongoose'

export const CATEGORIES = ['Men', 'Women', 'Kids']

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: CATEGORIES },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    sizes: { type: [String], default: [] },
    image: { type: String, required: true },
  },
  { timestamps: true }
)

export default mongoose.model('Product', productSchema)