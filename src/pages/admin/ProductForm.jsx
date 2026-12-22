import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CATEGORIES } from '../../data/products'
import {
  adminCreateProduct,
  adminUpdateProduct,
  adminUploadImage,
  getProduct,
} from '../../api'
import { useAuth } from '../../context/AuthContext'
import FormField from '../../components/FormFeild'

const CATS = CATEGORIES.filter((c) => c !== 'All')
const emptyForm = { name: '', category: CATS[0], price: '', mrp: '', sizes: '', image: '' }

export default function ProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { token } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [notFound, setNotFound] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    let ignore = false

    getProduct(id)
      .then((p) => {
        if (ignore) return
        if (!p) {
          setNotFound(true)
          return
        }
        setForm({
          name: p.name,
          category: p.category,
          price: String(p.price),
          mrp: String(p.mrp),
          sizes: p.sizes.join(', '),
          image: p.image,
        })
      })
      .catch((err) => {
        if (!ignore) setServerError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [id])

  if (loading) {
    return <p className="py-24 text-center text-stone-500">Loading...</p>
  }

  if (notFound) {
    return (
      <div className="py-24 text-center">
        <p>Product nahi mila.</p>
        <Link to="/admin/products" className="mt-4 inline-block underline">
          Products par wapas jao
        </Link>
      </div>
    )
  }

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const parseSizes = () => [
    ...new Set(form.sizes.split(',').map((s) => s.trim()).filter(Boolean)),
  ]

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setServerError('')
    setUploading(true)
    try {
      const { url } = await adminUploadImage(file, token)
      setForm((f) => ({ ...f, image: url }))
      setErrors((er) => ({ ...er, image: undefined }))
    } catch (err) {
      setServerError(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const validate = () => {
    const er = {}
    const price = Number(form.price)
    const mrp = Number(form.mrp)

    if (form.name.trim().length < 2) er.name = 'Product ka naam daalo'
    if (!Number.isInteger(price) || price < 1) er.price = 'Price poora number ho (1 ya zyada)'
    if (!Number.isInteger(mrp) || mrp < price) er.mrp = 'MRP price se kam nahi ho sakta'
    if (parseSizes().length === 0) er.sizes = 'Kam se kam ek size likho, comma se alag karke'
    if (!form.image) er.image = 'Product ki photo upload karo'

    setErrors(er)
    return Object.keys(er).length === 0
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return

    const data = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      mrp: Number(form.mrp),
      sizes: parseSizes(),
      image: form.image,
    }

    setSaving(true)
    try {
      if (isEdit) {
        await adminUpdateProduct(id, data, token)
      } else {
        await adminCreateProduct(data, token)
      }
      navigate('/admin/products')
    } catch (err) {
      setServerError(err.message)
      setSaving(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/admin/products" className="text-sm text-stone-600 hover:text-accent">
        ← Products
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-brand">
        {isEdit ? 'Product edit karo' : 'Naya product'}
      </h1>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <FormField
          label="Product ka naam"
          name="name"
          value={form.name}
          onChange={onChange}
          error={errors.name}
        />

        <label className="block text-sm">
          <span className="mb-1 block text-stone-600">Category</span>
          <select
            name="category"
            value={form.category}
            onChange={onChange}
            className="w-full rounded-lg border bg-white px-3 py-2 outline-none focus:border-brand"
          >
            {CATS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Price (₹)"
            name="price"
            type="number"
            min="1"
            inputMode="numeric"
            value={form.price}
            onChange={onChange}
            error={errors.price}
          />
          <FormField
            label="MRP (₹)"
            name="mrp"
            type="number"
            min="1"
            inputMode="numeric"
            value={form.mrp}
            onChange={onChange}
            error={errors.mrp}
          />
        </div>

        <FormField
          label="Sizes (comma se alag karo, jaise S, M, L, XL)"
          name="sizes"
          value={form.sizes}
          onChange={onChange}
          error={errors.sizes}
        />

        <div className="text-sm">
          <label htmlFor="photo" className="mb-1 block text-stone-600">
            Product ki photo (JPG, PNG ya WebP, 5 MB tak)
          </label>
          <input
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onFile}
            disabled={uploading}
            className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-brand file:px-4 file:py-2 file:text-white"
          />
          {uploading && <p className="mt-2 text-stone-500">Photo upload ho rahi hai...</p>}
          {errors.image && <p className="mt-2 text-xs text-accent">{errors.image}</p>}
          {form.image && (
            <img
              src={form.image}
              alt="Product preview"
              className="mt-3 h-48 w-36 rounded-xl object-cover"
            />
          )}
        </div>

        {serverError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>
        )}

        <button
          disabled={saving || uploading}
          className="rounded-full bg-brand px-10 py-3 font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {saving ? 'Save ho raha hai...' : isEdit ? 'Changes save karo' : 'Product jodo'}
        </button>
      </form>
    </section>
  )
}