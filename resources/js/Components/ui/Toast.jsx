import { useEffect } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [onClose])

  const styles = {
    success: 'bg-brand text-white',
    error:   'bg-danger text-white',
  }

  const Icon = type === 'success' ? CheckCircle : XCircle

  return (
    // bottom-6 on desktop (no bottom bar), bottom-24 on mobile (clears tab bar)
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50
        flex items-center gap-3 px-5 py-3 rounded-2xl shadow-lg
        ${styles[type]} max-w-sm w-[calc(100vw-2rem)]`}
    >
      <Icon size={18} aria-hidden="true" className="shrink-0" />
      <span className="flex-1 text-sm font-medium">{message}</span>
      <button
        onClick={onClose}
        aria-label="Dismiss"
        className="shrink-0 opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
