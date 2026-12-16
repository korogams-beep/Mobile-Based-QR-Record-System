import { CheckCircle, Clock, AlertCircle, XCircle, ShieldAlert } from 'lucide-react'

// ── Status configurations ─────────────────────────────────────────────────────
// Every status uses SOFT backgrounds with colored text — never a solid crimson
// block that could be mistaken for a primary button.

const docConfig = {
  pending:    { label: 'Pending',    icon: Clock,       bg: 'bg-[#FBEFD9]', text: 'text-[#B45309]' },
  incomplete: { label: 'Incomplete', icon: AlertCircle, bg: 'bg-[#EEEAE7]', text: 'text-[#5F5656]' },
  verified:   { label: 'Verified',   icon: CheckCircle, bg: 'bg-[#E6F2EB]', text: 'text-[#1E7B4F]' },
  rejected:   { label: 'Rejected',   icon: XCircle,     bg: 'bg-[#FBE7E5]', text: 'text-[#B3261E]' },
}

const benConfig = {
  pending:  { label: 'Pending',  icon: Clock,       bg: 'bg-[#FBEFD9]', text: 'text-[#B45309]' },
  approved: { label: 'Approved', icon: CheckCircle, bg: 'bg-[#E6F2EB]', text: 'text-[#1E7B4F]' },
  rejected: { label: 'Rejected', icon: XCircle,     bg: 'bg-[#FBE7E5]', text: 'text-[#B3261E]' },
}

// Fallback for unknown statuses
const fallback = { label: 'Unknown', icon: Clock, bg: 'bg-[#EEEAE7]', text: 'text-[#5F5656]' }

export default function StatusBadge({ status, type = 'beneficiary', size = 'sm' }) {
  const config = type === 'document' ? docConfig : benConfig
  const cfg = config[status] ?? { ...fallback, label: status }
  const Icon = cfg.icon

  const textSize = size === 'sm' ? 'text-xs' : 'text-sm'
  const iconSize = size === 'sm' ? 12 : 14
  const padding  = size === 'sm' ? 'px-2 py-0.5' : 'px-2.5 py-1'

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold leading-none
        ${textSize} ${padding} ${cfg.bg} ${cfg.text}`}
    >
      <Icon size={iconSize} aria-hidden="true" />
      {cfg.label}
    </span>
  )
}
