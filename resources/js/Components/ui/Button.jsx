export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const base = [
    'inline-flex items-center justify-center font-semibold rounded-xl',
    'transition-colors duration-150',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand-700',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'active:scale-[0.97]',
  ].join(' ')

  const variants = {
    // Solid brand-700 — primary actions
    primary:   'bg-brand-700 text-white hover:bg-brand-600 active:bg-brand-800',
    // Outlined brand-700 — secondary actions
    secondary: 'bg-white text-brand-700 border border-brand-700 hover:bg-brand-50 active:bg-brand-100',
    // Soft danger — destructive confirmation (never a solid red block)
    danger:    'bg-danger-bg text-danger border border-brand-200 hover:bg-brand-100',
    // Ghost — tertiary / cancel
    ghost:     'bg-transparent text-brand-700 hover:bg-brand-50 active:bg-brand-100',
    // Keep gold alias working → maps to warning amber style
    gold:      'bg-warning-bg text-warning border border-warning/30 hover:opacity-90',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm min-h-[36px]',
    md: 'px-4 py-2.5 text-sm min-h-[44px]',
    lg: 'px-6 py-3 text-base min-h-[52px] w-full',
  }

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}
