import { useEffect } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  const styles = {
    success: 'bg-brand text-white',
    error:   'bg-danger text-white',
  }

  const Icon = type === 'success' ? CheckCircle : XCircle

  return (
    <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-lg ${styles[type]} max-w-xs w-full`}>
      <Icon size={20} />
      <span className="flex-1 text-sm font-medium">{message}</span>
      <button onClick={onClose} className="shrink-0 opacity-80 hover:opacity-100"><X size={16} /></button>
    </div>
  )
}
