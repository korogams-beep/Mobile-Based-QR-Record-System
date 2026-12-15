import { CheckCircle, Clock, AlertCircle, XCircle, ShieldAlert } from 'lucide-react'

// Document statuses
const docConfig = {
  pending:    { label: 'Pending',    icon: Clock,        className: 'bg-amber-100 text-amber-800' },
  incomplete: { label: 'Incomplete', icon: AlertCircle,  className: 'bg-orange-100 text-orange-800' },
  verified:   { label: 'Verified',   icon: CheckCircle,  className: 'bg-green-100 text-green-800' },
  // Rejected: solid dark crimson fill, white text — clearly an alert, not a button
  rejected:   { label: 'Rejected',   icon: ShieldAlert,  className: 'bg-danger text-white' },
}

// Beneficiary statuses
const benConfig = {
  pending:  { label: 'Pending',  icon: Clock,       className: 'bg-amber-100 text-amber-800' },
  approved: { label: 'Approved', icon: CheckCircle, className: 'bg-green-100 text-green-800' },
  // Rejected: same solid alarm treatment
  rejected: { label: 'Rejected', icon: ShieldAlert, className: 'bg-danger text-white' },
}

export default function StatusBadge({ status, type = 'beneficiary', size = 'sm' }) {
  const config = type === 'document' ? docConfig : benConfig
  const cfg = config[status] ?? { label: status, icon: Clock, className: 'bg-gray-100 text-gray-700' }
  const Icon = cfg.icon

  const textSize = size === 'sm' ? 'text-xs' : 'text-sm'
  const iconSize = size === 'sm' ? 14 : 16
  const padding  = size === 'sm' ? 'px-2 py-0.5' : 'px-3 py-1'

  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-semibold ${textSize} ${padding} ${cfg.className}`}>
      <Icon size={iconSize} />
      {cfg.label}
    </span>
  )
}
