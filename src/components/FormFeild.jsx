export default function FormField({ label, error, ...props }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block text-muted">{label}</span>
      <input
        {...props}
        aria-invalid={error ? true : undefined}
        className={`w-full border bg-white px-3.5 py-2.5 outline-none transition-colors focus:border-brand focus:ring-1 focus:ring-brand ${
          error ? 'border-accent' : ''
        }`}
      />
      {error && <span className="mt-1.5 block text-xs text-accent">{error}</span>}
    </label>
  )
}