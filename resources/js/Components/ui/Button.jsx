export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  // active:scale only runs when motion is not reduced — handled globally in CSS
  const base = [
    'inline-flex items-center justify-center font-semibold rounded-xl',
    'transition-colors duration-150',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'active:scale-[0.97]',
  ].join(' ')

  const variants = {
    primary:   'bg-brand text-white hover:bg-brand-dark active:bg-brand-dark',
    secondary: 'bg-white text-brand border border-brand hover:bg-brand-tint active:bg-brand-tint',
    danger:    'bg-danger text-white hover:opacity-90',
    ghost:     'bg-transparent text-brand hover:bg-brand-tint active:bg-brand-tint',
    gold:      'bg-gold text-white hover:opacity-90',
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
