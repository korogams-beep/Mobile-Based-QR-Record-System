let _id = 0
function uid(prefix) { return `${prefix}-${++_id}` }

export default function Input({ label, error, id: externalId, className = '', ...props }) {
  const inputId = externalId ?? uid('input')
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-err` : undefined}
        className={`w-full rounded-xl border px-4 py-2.5 text-sm bg-white text-ink
          focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus:border-transparent
          min-h-[44px] transition-colors duration-150
          placeholder:text-ink-3
          ${error
            ? 'border-danger focus-visible:ring-danger'
            : 'border-[#E6DEDA] hover:border-brand-500'
          } ${className}`}
        {...props}
      />
      {error && (
        <p id={`${inputId}-err`} role="alert" className="text-xs text-danger mt-0.5">
          {error}
        </p>
      )}
    </div>
  )
}
