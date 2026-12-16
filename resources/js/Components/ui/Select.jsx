let _id = 0
function uid(prefix) { return `${prefix}-${++_id}` }

export default function Select({ label, error, id: externalId, children, className = '', ...props }) {
  const selectId = externalId ?? uid('select')
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-brand-dark">
          {label}
        </label>
      )}
      <select
        id={selectId}
        aria-invalid={!!error}
        aria-describedby={error ? `${selectId}-err` : undefined}
        className={`w-full rounded-xl border px-4 py-2.5 text-base bg-white
          focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus:border-transparent
          min-h-[44px] transition-colors
          ${error
            ? 'border-danger focus-visible:ring-danger'
            : 'border-gray-300 hover:border-brand-bright'
          } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={`${selectId}-err`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
