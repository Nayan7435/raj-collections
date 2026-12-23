import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import FormField from '../components/FormFeild'
import usePageTitle from '../hooks/usePageTitle'

export default function Login() {
  const { user, login } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  usePageTitle('Login');

  if (user) return <Navigate to={from} replace />

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.email.trim() || !form.password) {
      setError('Email aur password daalo')
      return
    }

    setBusy(true)
    try {
      await login(form.email, form.password)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-bold text-brand">Login</h1>
      <p className="mt-1 text-sm text-stone-600">Wapas aane ka shukriya.</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={onChange}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={onChange}
        />

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}

        <button
          disabled={busy}
          className="w-full rounded-full bg-brand py-3 font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {busy ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Account nahi hai?{' '}
        <Link to="/signup" state={{ from }} className="font-medium text-brand underline">
          Signup karo
        </Link>
      </p>
    </section>
  )
}