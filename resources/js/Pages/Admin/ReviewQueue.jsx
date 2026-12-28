import { useState } from 'react'
import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import StatusBadge from '../../Components/StatusBadge'
import { beneficiaries } from '../../data/mock'
import { ChevronRight, AlertCircle, Search, CheckCircle, XCircle, ThumbsUp } from 'lucide-react'
import { AlertCircle as AlertIcon } from 'lucide-react'

export default function ReviewQueue() {
  const [search, setSearch] = useState('')

  const allQueue = beneficiaries.filter((b) =>
    b.requirements.some((r) => r.status === 'pending' || r.status === 'incomplete'),
  )

  const queue = search
    ? allQueue.filter((b) => b.full_name.toLowerCase().includes(search.toLowerCase()))
    : allQueue

  // Desktop master-detail: track selected beneficiary id
  const [selectedId, setSelectedId] = useState(queue[0]?.id ?? null)
  const selected = queue.find((b) => b.id === selectedId) ?? null

  return (
    <MobileLayout title="Review Queue">
      {/* ── Desktop: side-by-side master-detail ─────────────────────────── */}
      <div className="lg:grid lg:grid-cols-5 lg:gap-6 py-4">

        {/* List panel */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="text-warning shrink-0" aria-hidden="true" />
            <p className="text-sm text-ink-2">
              {allQueue.length} beneficiar{allQueue.length === 1 ? 'y' : 'ies'} awaiting review.
            </p>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search review queue"
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-700 hover:border-brand-500 min-h-[44px] transition-colors duration-150 text-ink placeholder:text-ink-3"
            />
          </div>

          {queue.length === 0 ? (
            <Card className="p-6 text-center text-sm text-ink-2">
              All documents reviewed. No pending items.
            </Card>
          ) : (
            queue.map((b) => {
              const pendingCount = b.requirements.filter(
                (r) => r.status === 'pending' || r.status === 'incomplete',
              ).length
              const isSelected = b.id === selectedId

              return (
                <div key={b.id}>
                  {/* Phone link (hidden on desktop) */}
                  <Link href={`/admin/reviews/${b.id}`} className="lg:hidden block">
                    <Card className="p-4 flex items-center gap-3 active:bg-brand-50 transition-colors duration-150">
                      <QueueRow b={b} pendingCount={pendingCount} />
                    </Card>
                  </Link>

                  {/* Desktop button */}
                  <button
                    type="button"
                    onClick={() => setSelectedId(b.id)}
                    className={`hidden lg:flex w-full items-center gap-3 p-4 rounded-2xl border transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                      isSelected
                        ? 'border-brand-700 bg-brand-50'
                        : 'border-border bg-white hover:border-brand-500'
                    }`}
                  >
                    <QueueRow b={b} pendingCount={pendingCount} />
                  </button>
                </div>
              )
            })
          )}
        </div>

        {/* Detail panel (desktop only) */}
        <div className="hidden lg:block lg:col-span-3">
          {selected ? (
            <ReviewDetailPanel key={selected.id} beneficiary={selected} />
          ) : (
            <Card className="p-10 flex items-center justify-center text-sm text-ink-2">
              Select a beneficiary from the list.
            </Card>
          )}
        </div>
      </div>
    </MobileLayout>
  )
}

// ── Shared row content ────────────────────────────────────────────────────────
function QueueRow({ b, pendingCount }) {
  return (
    <>
      <div className="w-10 h-10 rounded-full bg-brand-700 text-white flex items-center justify-center font-bold text-sm shrink-0" aria-hidden="true">
        {b.full_name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-ink truncate">{b.full_name}</p>
        <p className="text-xs text-ink-2 mt-0.5">{b.barangay} · {b.program}</p>
        <p className="text-xs text-warning mt-0.5 font-medium">
          {pendingCount} document{pendingCount > 1 ? 's' : ''} to review
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <StatusBadge status={b.status} />
        <ChevronRight size={15} className="text-ink-3" aria-hidden="true" />
      </div>
    </>
  )
}

// ── Type labels ────────────────────────────────────────────────────────────────
const typeLabels = {
  valid_id:           'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form:   'Application Form',
}

// ── Inline detail panel (desktop only) ────────────────────────────────────────
function ReviewDetailPanel({ beneficiary }) {
  const [docStatuses, setDocStatuses] = useState(
    Object.fromEntries(beneficiary.requirements.map((r) => [r.id, r.status])),
  )
  const [remarks, setRemarks] = useState(
    Object.fromEntries(beneficiary.requirements.map((r) => [r.id, r.remarks ?? ''])),
  )
  const [toast, setToast] = useState(null)

  function setDocStatus(docId, status) {
    setDocStatuses((prev) => ({ ...prev, [docId]: status }))
    setToast({ message: 'Document status saved.', type: 'success' })
  }

  const notVerifiedCount = beneficiary.requirements.filter(
    (r) => docStatuses[r.id] !== 'verified',
  ).length
  const canApprove = notVerifiedCount === 0

  function handleApprove() {
    if (!canApprove) return
    setToast({ message: 'Beneficiary approved! QR code generated.', type: 'success' })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Profile */}
      <Card className="p-4 flex items-center justify-between">
        <div>
          <p className="font-bold text-ink">{beneficiary.full_name}</p>
          <p className="text-xs text-ink-2 mt-0.5">{beneficiary.barangay} · {beneficiary.program}</p>
        </div>
        <StatusBadge status={beneficiary.status} size="md" />
      </Card>

      {/* Documents */}
      {beneficiary.requirements.map((doc) => {
        const currentStatus = docStatuses[doc.id]
        return (
          <Card key={doc.id} className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-ink">{typeLabels[doc.type]}</span>
              <StatusBadge status={currentStatus} type="document" size="md" />
            </div>
            {/* Document preview placeholder */}
            <div className="w-full h-28 rounded-xl bg-surface border border-dashed border-border flex items-center justify-center text-xs text-ink-2">
              Document preview (not available in demo)
            </div>
            <textarea
              className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-700 hover:border-brand-500 resize-none transition-colors duration-150 text-ink placeholder:text-ink-3"
              rows={2}
              placeholder="Remarks (optional for Verified, required for Incomplete/Rejected)…"
              value={remarks[doc.id]}
              onChange={(e) => setRemarks((prev) => ({ ...prev, [doc.id]: e.target.value }))}
            />
            {/* Action buttons — tinted background shows active outcome at a glance */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDocStatus(doc.id, 'verified')}
                className={`flex-1 flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[44px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                  currentStatus === 'verified'
                    ? 'bg-success-bg text-success border-success/30'
                    : 'bg-white text-ink-2 border-border hover:border-success/50 hover:bg-success-bg/50'
                }`}
              >
                <CheckCircle size={14} aria-hidden="true" /> Verify
              </button>
              <button
                type="button"
                onClick={() => setDocStatus(doc.id, 'incomplete')}
                className={`flex-1 flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[44px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                  currentStatus === 'incomplete'
                    ? 'bg-warning-bg text-warning border-warning/30'
                    : 'bg-white text-ink-2 border-border hover:border-warning/50 hover:bg-warning-bg/50'
                }`}
              >
                <AlertIcon size={14} aria-hidden="true" /> Incomplete
              </button>
              <button
                type="button"
                onClick={() => setDocStatus(doc.id, 'rejected')}
                className={`flex-1 flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[44px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                  currentStatus === 'rejected'
                    ? 'bg-danger-bg text-danger border-danger/30'
                    : 'bg-white text-ink-2 border-border hover:border-danger/50 hover:bg-danger-bg/50'
                }`}
              >
                <XCircle size={14} aria-hidden="true" /> Reject
              </button>
            </div>
          </Card>
        )
      })}

      <div className="flex flex-col gap-1.5">
        <Button size="lg" variant="primary" className="gap-2" onClick={handleApprove} disabled={!canApprove}>
          <ThumbsUp size={18} /> Approve Beneficiary
        </Button>
        {!canApprove && (
          <p className="text-xs text-center text-ink-2">
            {notVerifiedCount} document{notVerifiedCount !== 1 ? 's' : ''} not yet verified
          </p>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
