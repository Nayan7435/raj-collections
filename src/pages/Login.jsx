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
    <section className="mx-auto max-w-md px-4 py-16 md:py-24">
      <h1 className="text-4xl text-brand md:text-5xl">Login</h1>
      <p className="mt-2 text-muted">Wapas aane ka shukriya.</p>

      <form onSubmit={onSubmit} noValidate className="mt-10 space-y-5">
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
          <p className="border border-accent/30 bg-accent/5 p-3 text-sm text-accent">
            {error}
          </p>
        )}

        <button disabled={busy} className="btn w-full">
          {busy ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p className="mt-8 text-sm text-muted">
        Account nahi hai?{' '}
        <Link to="/signup" state={{ from }} className="link-line font-medium text-brand">
          Signup karo
        </Link>
      </p>
    </section>
  )
}