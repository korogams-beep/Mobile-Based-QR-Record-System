import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import { assistanceLogEntries } from '../../data/mock'
import { CheckCircle, Clock, ShieldAlert, List } from 'lucide-react'

const FILTERS = [
  { key: 'all',          label: 'All' },
  { key: 'released',     label: 'Released' },
  { key: 'repeat_claim', label: 'Repeat claim' },
]

// Status badges: never use a solid-block color for warning/danger — use bg + text token pair
const STATUS_CONFIG = {
  repeat_claim: { label: 'Repeat claim', icon: ShieldAlert, className: 'bg-danger-bg text-danger' },
  released:     { label: 'Released',     icon: CheckCircle, className: 'bg-success-bg text-success' },
  unverified:   { label: 'Unverified',   icon: Clock,       className: 'bg-neutral-bg text-neutral' },
}

export default function AssistanceLog() {
  const [filter, setFilter] = useState('all')

  const filtered = assistanceLogEntries.filter(
    (e) => filter === 'all' || e.status === filter,
  )

  const releasedCount = assistanceLogEntries.filter((e) => e.status === 'released').length
  const blockedCount  = assistanceLogEntries.filter((e) => e.status === 'repeat_claim').length

  return (
    <MobileLayout title="Assistance Log" showBack backHref="/admin/analytics">
      <div className="py-4 flex flex-col gap-4">

        {/* Summary */}
        <p className="text-sm text-ink-2">
          {releasedCount} release{releasedCount !== 1 ? 's' : ''} · {blockedCount} blocked scan{blockedCount !== 1 ? 's' : ''}
        </p>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={`px-3 h-9 rounded-full text-xs font-semibold shrink-0 transition-colors duration-150 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                filter === key
                  ? 'bg-brand-700 text-white'
                  : 'bg-white border border-border text-ink-2 hover:border-brand-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <Card className="p-10 flex flex-col items-center gap-3 text-center">
            <List size={28} className="text-ink-3" aria-hidden="true" />
            <p className="text-sm text-ink-2">No entries match this filter.</p>
          </Card>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((entry) => {
              const cfg  = STATUS_CONFIG[entry.status] ?? STATUS_CONFIG.unverified
              const Icon = cfg.icon

              return (
                <Card key={entry.id} className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-ink truncate">
                      {entry.beneficiary_name}
                    </p>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold shrink-0 ${cfg.className}`}>
                      <Icon size={12} aria-hidden="true" />
                      {cfg.label}
                    </span>
                  </div>

                  <p className="text-xs text-ink-2">{entry.details}</p>

                  <div className="flex items-center justify-between pt-0.5">
                    <p className="text-xs text-ink-2">By {entry.logged_by}</p>
                    {entry.amount !== null && (
                      <p className="text-sm font-bold text-ink tabular-nums">
                        ₱{entry.amount.toLocaleString()}
                      </p>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </MobileLayout>
  )
}
