import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import FormField from '../components/FormFeild'
import usePageTitle from '../hooks/usePageTitle'

export default function Signup() {
  const { user, register } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  usePageTitle('Signup');

  if (user) return <Navigate to={from} replace />

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Apna naam daalo'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Valid email daalo'
    if (form.password.length < 6) e.password = 'Kam se kam 6 akshar ka password rakho'
    if (form.confirm !== form.password) e.confirm = 'Dono password same hone chahiye'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    if (!validate()) return

    setBusy(true)
    try {
      await register(form.name.trim(), form.email.trim(), form.password)
    } catch (err) {
      setServerError(err.message)
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-bold text-brand">Signup</h1>
      <p className="mt-1 text-sm text-stone-600">Account banao aur order karna shuru karo.</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
        <FormField
          label="Full Name"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={onChange}
          error={errors.name}
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={onChange}
          error={errors.email}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={onChange}
          error={errors.password}
        />
        <FormField
          label="Confirm Password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={onChange}
          error={errors.confirm}
        />

        {serverError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>
        )}

        <button
          disabled={busy}
          className="w-full rounded-full bg-brand py-3 font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {busy ? 'Please wait...' : 'Account banao'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Pehle se account hai?{' '}
        <Link to="/login" state={{ from }} className="font-medium text-brand underline">
          Login karo
        </Link>
      </p>
    </section>
  )
}