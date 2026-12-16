import { useState } from 'react'
import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import StatusBadge from '../../Components/StatusBadge'
import { beneficiaries } from '../../data/mock'
import { ChevronRight, AlertCircle, Search } from 'lucide-react'
import ReviewShow from './ReviewShow'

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
            <AlertCircle size={16} className="text-gold shrink-0" />
            <p className="text-sm text-gray-600">
              {allQueue.length} beneficiar{allQueue.length === 1 ? 'y' : 'ies'} awaiting review.
            </p>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search review queue"
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand hover:border-brand-bright min-h-[44px] transition-colors"
            />
          </div>

          {queue.length === 0 ? (
            <Card className="p-6 text-center text-sm text-gray-400">
              All documents reviewed. No pending items.
            </Card>
          ) : (
            queue.map((b) => {
              const pendingCount = b.requirements.filter(
                (r) => r.status === 'pending' || r.status === 'incomplete',
              ).length
              const isSelected = b.id === selectedId

              return (
                /* Phone: navigate to detail page. Desktop: set selectedId in state */
                <div key={b.id}>
                  {/* Phone link (hidden on desktop) */}
                  <Link href={`/admin/reviews/${b.id}`} className="lg:hidden block">
                    <Card className="p-4 flex items-center gap-3 active:bg-brand-tint transition-colors">
                      <QueueRow b={b} pendingCount={pendingCount} />
                    </Card>
                  </Link>

                  {/* Desktop button */}
                  <button
                    type="button"
                    onClick={() => setSelectedId(b.id)}
                    className={`hidden lg:flex w-full items-center gap-3 p-4 rounded-2xl border transition-colors text-left ${
                      isSelected
                        ? 'border-brand bg-brand-tint'
                        : 'border-rose-100 bg-white hover:border-brand-bright'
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
            <ReviewDetailPanel beneficiary={selected} />
          ) : (
            <Card className="p-10 flex items-center justify-center text-sm text-gray-400">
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
      <div className="w-10 h-10 rounded-full bg-brand text-white flex items-center justify-center font-bold text-sm shrink-0">
        {b.full_name.charAt(0)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-brand-dark truncate">{b.full_name}</p>
        <p className="text-xs text-gray-500 mt-0.5">{b.barangay} · {b.program}</p>
        <p className="text-xs text-yellow-700 mt-0.5 font-medium">
          {pendingCount} document{pendingCount > 1 ? 's' : ''} to review
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <StatusBadge status={b.status} />
        <ChevronRight size={16} className="text-gray-400" />
      </div>
    </>
  )
}

// ── Inline detail panel (desktop only — reuses ReviewShow logic) ──────────────
import { useState as useDetailState } from 'react'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { CheckCircle, XCircle, AlertCircle as AlertIcon, ThumbsUp } from 'lucide-react'

const typeLabels = {
  valid_id: 'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form: 'Application Form',
}

function ReviewDetailPanel({ beneficiary }) {
  const [docStatuses, setDocStatuses] = useDetailState(
    Object.fromEntries(beneficiary.requirements.map((r) => [r.id, r.status])),
  )
  const [remarks, setRemarks] = useDetailState(
    Object.fromEntries(beneficiary.requirements.map((r) => [r.id, r.remarks ?? ''])),
  )
  const [toast, setToast] = useDetailState(null)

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
          <p className="font-bold text-brand-dark">{beneficiary.full_name}</p>
          <p className="text-xs text-gray-500 mt-0.5">{beneficiary.barangay} · {beneficiary.program}</p>
        </div>
        <StatusBadge status={beneficiary.status} size="md" />
      </Card>

      {/* Documents */}
      {beneficiary.requirements.map((doc) => (
        <Card key={doc.id} className="p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sm text-brand-dark">{typeLabels[doc.type]}</span>
            <StatusBadge status={docStatuses[doc.id]} type="document" size="md" />
          </div>
          <div className="w-full h-28 rounded-xl bg-surface border border-dashed border-rose-200 flex items-center justify-center text-xs text-gray-400">
            Document preview
          </div>
          <textarea
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand hover:border-brand-bright resize-none transition-colors"
            rows={2}
            placeholder="Remarks (optional for Verified, required for Incomplete/Rejected)…"
            value={remarks[doc.id]}
            onChange={(e) => setRemarks((prev) => ({ ...prev, [doc.id]: e.target.value }))}
          />
          {/* Action buttons — left-border tint shows outcome at a glance */}
          <div className="flex gap-2">
            <Button type="button" size="sm" variant={docStatuses[doc.id] === 'verified'   ? 'primary'   : 'secondary'} className={`flex-1 gap-1 border-l-4 ${docStatuses[doc.id] === 'verified'   ? 'border-l-green-600' : 'border-l-green-300'}`} onClick={() => setDocStatus(doc.id, 'verified')}>
              <CheckCircle size={14} /> Verify
            </Button>
            <Button type="button" size="sm" variant={docStatuses[doc.id] === 'incomplete' ? 'gold'      : 'secondary'} className={`flex-1 gap-1 border-l-4 ${docStatuses[doc.id] === 'incomplete' ? 'border-l-amber-500' : 'border-l-amber-300'}`} onClick={() => setDocStatus(doc.id, 'incomplete')}>
              <AlertIcon size={14} /> Incomplete
            </Button>
            <Button type="button" size="sm" variant={docStatuses[doc.id] === 'rejected'   ? 'danger'    : 'secondary'} className={`flex-1 gap-1 border-l-4 ${docStatuses[doc.id] === 'rejected'   ? 'border-l-brand-dark' : 'border-l-rose-300'}`} onClick={() => setDocStatus(doc.id, 'rejected')}>
              <XCircle size={14} /> Reject
            </Button>
          </div>
        </Card>
      ))}

      <div className="flex flex-col gap-1.5">
        <Button size="lg" variant="primary" className="gap-2" onClick={handleApprove} disabled={!canApprove}>
          <ThumbsUp size={18} /> Approve Beneficiary
        </Button>
        {!canApprove && (
          <p className="text-xs text-center text-gray-500">
            {notVerifiedCount} document{notVerifiedCount !== 1 ? 's' : ''} not yet verified
          </p>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
