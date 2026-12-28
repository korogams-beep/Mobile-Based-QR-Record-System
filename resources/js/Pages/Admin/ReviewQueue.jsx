import { useState } from 'react'
import { Link, router } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import StatusBadge from '../../Components/StatusBadge'
import { ChevronRight, AlertCircle, Search, CheckCircle, XCircle, ThumbsUp } from 'lucide-react'

export default function ReviewQueue({ queue = [] }) {
  const [search, setSearch] = useState('')

  const allQueue = queue.filter((b) =>
    b.requirements.some((r) => r.status === 'pending' || r.status === 'incomplete'),
  )

  const filtered = search
    ? allQueue.filter((b) => b.full_name.toLowerCase().includes(search.toLowerCase()))
    : allQueue

  // Desktop master-detail: track selected beneficiary id
  const [selectedId, setSelectedId] = useState(filtered[0]?.id ?? null)
  const selected = filtered.find((b) => b.id === selectedId) ?? null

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

          {filtered.length === 0 ? (
            <Card className="p-6 text-center text-sm text-ink-2">
              All documents reviewed. No pending items.
            </Card>
          ) : (
            filtered.map((b) => {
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
  const [remarks, setRemarks] = useState(
    Object.fromEntries(beneficiary.requirements.map((r) => [r.id, r.remarks ?? ''])),
  )
  const [toast, setToast] = useState(null)

  function decide(doc, decision) {
    router.post(
      `/admin/requirements/${doc.id}/${decision}`,
      { remarks: remarks[doc.id] ?? '' },
      { preserveScroll: true },
    )
  }

  function handleApprove() {
    router.post(`/admin/beneficiaries/${beneficiary.id}/approve`, {}, { preserveScroll: true })
  }

  const notVerifiedCount = beneficiary.requirements.filter((r) => r.status !== 'verified').length
  const canApprove = notVerifiedCount === 0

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
        const currentStatus = doc.status
        return (
          <Card key={doc.id} className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-ink">{typeLabels[doc.type]}</span>
              <StatusBadge status={currentStatus} type="document" size="md" />
            </div>
            {/* File preview */}
            <div className="w-full h-28 rounded-xl bg-surface border border-dashed border-border flex items-center justify-center overflow-hidden">
              {doc.file_url ? (
                (doc.is_pdf || doc.is_docx) ? (
                  <a href={doc.file_url} target="_blank" rel="noreferrer"
                    className="text-xs text-brand-700 underline px-3 text-center">
                    {doc.is_docx ? 'View DOCX' : 'View PDF'}
                  </a>
                ) : (
                  <img src={doc.file_url} alt="Uploaded document" className="h-full w-full object-cover rounded-xl" />
                )
              ) : (
                <span className="text-xs text-ink-2">No file uploaded yet</span>
              )}
            </div>
            <textarea
              className="w-full border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-700 hover:border-brand-500 resize-none transition-colors duration-150 text-ink placeholder:text-ink-3"
              rows={2}
              placeholder="Remarks (optional for Verified, required for Incomplete/Rejected)…"
              value={remarks[doc.id]}
              onChange={(e) => setRemarks((prev) => ({ ...prev, [doc.id]: e.target.value }))}
            />
            <div className="flex gap-2">
              {[
                { decision: 'verify',     label: 'Verify',     activeClass: 'bg-success-bg text-success border-success/30',     inactiveClass: 'hover:border-success/50 hover:bg-success-bg/50',   Icon: CheckCircle },
                { decision: 'incomplete', label: 'Incomplete', activeClass: 'bg-warning-bg text-warning border-warning/30',     inactiveClass: 'hover:border-warning/50 hover:bg-warning-bg/50',   Icon: AlertCircle },
                { decision: 'reject',     label: 'Reject',     activeClass: 'bg-danger-bg text-danger border-danger/30',       inactiveClass: 'hover:border-danger/50 hover:bg-danger-bg/50',     Icon: XCircle },
              ].map(({ decision, label, activeClass, inactiveClass, Icon }) => {
                const statusMap = { verify: 'verified', incomplete: 'incomplete', reject: 'rejected' }
                const isActive = currentStatus === statusMap[decision]
                return (
                  <button
                    key={decision}
                    type="button"
                    onClick={() => decide(doc, decision)}
                    className={`flex-1 flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[44px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                      isActive ? activeClass : `bg-white text-ink-2 border-border ${inactiveClass}`
                    }`}
                  >
                    <Icon size={14} aria-hidden="true" /> {label}
                  </button>
                )
              })}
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