export default function FormField({ label, error, ...props }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-stone-600">{label}</span>
      <input
        {...props}
        className={`w-full rounded-lg border bg-white px-3 py-2 outline-none focus:border-brand ${
          error ? 'border-accent' : ''
        }`}
      />
      {error && <span className="mt-1 block text-xs text-accent">{error}</span>}
    </label>
  )
}