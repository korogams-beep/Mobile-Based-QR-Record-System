import { useEffect } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [onClose])

  // Success: soft green. Error: soft danger red — both use text + icon, never raw crimson.
  const styles = {
    success: 'bg-[#E6F2EB] text-[#1E7B4F] border border-[#1E7B4F]/20',
    error:   'bg-[#FBE7E5] text-[#B3261E] border border-[#B3261E]/20',
  }

  const Icon = type === 'success' ? CheckCircle : XCircle

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50
        flex items-center gap-3 px-5 py-3 rounded-2xl shadow-md
        ${styles[type]} max-w-sm w-[calc(100vw-2rem)]`}
    >
      <Icon size={18} aria-hidden="true" className="shrink-0" />
      <span className="flex-1 text-sm font-medium">{message}</span>
      <button
        onClick={onClose}
        aria-label="Dismiss"
        className="shrink-0 opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current rounded"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
