import mongoose from 'mongoose'

export const CATEGORIES = ['Men', 'Women', 'Kids']

const variantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
)

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: CATEGORIES },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    variants: { type: [variantSchema], default: [] },
    image: { type: String, required: true },
  },
  { timestamps: true }
)

export default mongoose.model('Product', productSchema)