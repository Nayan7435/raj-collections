import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminDeleteProduct, getProducts } from '../../api'
import { useAuth } from '../../context/AuthContext'
import usePageTitle from '../../hooks/usePageTitle'

export default function AdminProducts() {
  const { token } = useAuth()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  usePageTitle('Admin Products');

  useEffect(() => {
    let ignore = false
    getProducts()
      .then((data) => {
        if (!ignore) setProducts(data)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [])

  const handleDelete = async (p) => {
    if (!window.confirm(`"${p.name}" ko delete karna hai?`)) return

    setError('')
    setDeletingId(p._id)
    try {
      await adminDeleteProduct(p._id, token)
      setProducts((prev) => prev.filter((x) => x._id !== p._id))
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-brand">Admin: Products</h1>
        <Link
          to="/admin/products/new"
          className="rounded-full bg-brand px-6 py-2.5 text-sm font-medium text-white hover:opacity-90"
        >
          + Naya product
        </Link>
      </div>

      {loading && <p className="mt-10 text-center text-stone-500">Loading...</p>}
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {!loading && products.length === 0 && !error && (
        <p className="mt-10 text-center text-stone-500">Abhi koi product nahi hai.</p>
      )}

      <ul className="mt-6 divide-y rounded-2xl bg-white shadow-sm">
        {products.map((p) => (
          <li key={p._id} className="flex flex-wrap items-center gap-4 p-4">
            <img src={p.image} alt={p.name} className="h-20 w-16 rounded-lg object-cover" />

            <div className="min-w-0 flex-1">
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-stone-500">{p.category}</p>
              <p className="text-sm">
                <span className="font-semibold">₹{p.price}</span>{' '}
                <span className="text-stone-400 line-through">₹{p.mrp}</span>
              </p>
              <p className="mt-1 text-sm">
                {p.variants.map((v) => (
                  <span
                    key={v.size}
                    className={`mr-3 ${
                      v.stock === 0
                        ? 'font-medium text-accent'
                        : v.stock <= 3
                          ? 'font-medium text-amber-700'
                          : 'text-stone-600'
                    }`}
                  >
                    {v.size}: {v.stock}
                  </span>
                ))}
              </p>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <Link to={`/admin/products/${p._id}/edit`} className="font-medium text-brand underline">
                Edit
              </Link>
              <button
                onClick={() => handleDelete(p)}
                disabled={deletingId === p._id}
                className="text-accent underline disabled:opacity-60"
              >
                {deletingId === p._id ? 'Delete ho raha hai...' : 'Delete'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}