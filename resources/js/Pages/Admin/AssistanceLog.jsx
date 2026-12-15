import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import { assistanceLogEntries } from '../../data/mock'
import { CheckCircle, Clock, ShieldAlert } from 'lucide-react'

const FILTERS = [
  { key: 'all', label: 'all' },
  { key: 'released', label: 'released' },
  { key: 'repeat_claim', label: 'repeat claim' },
]

const STATUS_CONFIG = {
  repeat_claim: {
    label: 'Repeat claim',
    icon: ShieldAlert,
    className: 'bg-brand-dark text-white',
  },
  released: {
    label: 'Released',
    icon: CheckCircle,
    className: 'bg-green-100 text-green-800',
  },
  unverified: {
    label: 'Unverified',
    icon: Clock,
    className: 'bg-amber-100 text-amber-800',
  },
}

export default function AssistanceLog() {
  const [filter, setFilter] = useState('all')

  const filtered = assistanceLogEntries.filter((entry) => {
    if (filter === 'all') return true
    return entry.status === filter
  })

  return (
    <MobileLayout title="Assistance Log" showBack backHref="/admin/analytics">
      <div className="p-4 flex flex-col gap-3">
        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map(({ key, label }) => {
            const active = filter === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 h-9 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                  active
                    ? 'bg-brand text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-bright'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        <p className="text-[13px] text-gray-500">
          December 2026 · 12 releases · 2 blocked scans
        </p>

        {/* Entries */}
        <div className="flex flex-col gap-2">
          {filtered.map((entry) => {
            const cfg = STATUS_CONFIG[entry.status] ?? STATUS_CONFIG.unverified
            const Icon = cfg.icon

            return (
              <Card key={entry.id} className="p-4 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-brand-dark truncate">
                    {entry.beneficiary_name}
                  </p>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold shrink-0 ${cfg.className}`}>
                    <Icon size={14} />
                    {cfg.label}
                  </span>
                </div>

                <p className="text-xs text-gray-500">{entry.details}</p>

                <div className="flex items-center justify-between pt-0.5">
                  <p className="text-xs text-gray-500">Logged by {entry.logged_by}</p>
                  {entry.amount !== null && (
                    <p className="text-sm font-bold text-brand-bright">
                      ₱{entry.amount.toLocaleString()}
                    </p>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </MobileLayout>
  )
}
