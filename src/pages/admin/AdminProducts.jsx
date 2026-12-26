import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminDeleteProduct, getProducts } from '../../api'
import { useAuth } from '../../context/AuthContext'
import usePageTitle from '../../hooks/usePageTitle'

const inr = (n) => '₹' + n.toLocaleString('en-IN')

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
    <section className="mx-auto max-w-5xl px-4 py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-4xl text-brand md:text-5xl">Products</h1>
        <Link to="/admin/products/new" className="btn">
          + Naya product
        </Link>
      </div>

      {loading && <p className="mt-10 text-center text-muted">Loading...</p>}
      {error && (
        <p className="mt-4 border border-accent/30 bg-accent/5 p-3 text-sm text-accent">
          {error}
        </p>
      )}

      {!loading && products.length === 0 && !error && (
        <p className="mt-10 text-center text-muted">Abhi koi product nahi hai.</p>
      )}

      <ul className="mt-8 divide-y border bg-white">
        {products.map((p) => (
          <li key={p._id} className="flex flex-wrap items-center gap-4 p-4">
            <img src={p.image} alt={p.name} className="h-20 w-16 object-cover" />

            <div className="min-w-0 flex-1">
              <p className="font-medium text-brand">{p.name}</p>
              <p className="text-sm text-muted">{p.category}</p>
              <p className="text-sm">
                <span className="font-semibold text-brand">{inr(p.price)}</span>{' '}
                <span className="text-muted line-through">{inr(p.mrp)}</span>
              </p>
              <p className="mt-1 text-sm">
                {p.variants.map((v) => (
                  <span
                    key={v.size}
                    className={`mr-3 ${
                      v.stock === 0
                        ? 'font-medium text-accent'
                        : v.stock <= 3
                          ? 'font-medium text-gold-dark'
                          : 'text-muted'
                    }`}
                  >
                    {v.size}: {v.stock}
                  </span>
                ))}
              </p>
            </div>

            <div className="flex items-center gap-5 text-sm">
              <Link
                to={`/admin/products/${p._id}/edit`}
                className="link-line font-medium text-brand"
              >
                Edit
              </Link>
              <button
                onClick={() => handleDelete(p)}
                disabled={deletingId === p._id}
                className="text-accent underline underline-offset-4 disabled:opacity-60"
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