export default function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm font-medium text-brand-dark">
          {label}
        </label>
      )}
      <select
        className={`w-full rounded-xl border px-4 py-2.5 text-base bg-white focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent min-h-[44px] transition-colors
          ${error
            ? 'border-danger focus:ring-danger'
            : 'border-gray-300 hover:border-brand-bright'
          } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}
