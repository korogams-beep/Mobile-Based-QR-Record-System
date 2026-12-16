import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import StatusBadge from '../../Components/StatusBadge'
import Toast from '../../Components/ui/Toast'
import { beneficiaries } from '../../data/mock'
import { CheckCircle, XCircle, AlertCircle, ThumbsUp } from 'lucide-react'

const typeLabels = {
  valid_id:           'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form:   'Application Form',
}

export default function ReviewShow({ id }) {
  const beneficiary = beneficiaries.find((b) => b.id === Number(id)) ?? beneficiaries[0]

  const [docStatuses, setDocStatuses] = useState(
    Object.fromEntries(beneficiary.requirements.map((r) => [r.id, r.status])),
  )
  const [remarks, setRemarks] = useState(
    Object.fromEntries(beneficiary.requirements.map((r) => [r.id, r.remarks ?? ''])),
  )
  const [toast, setToast] = useState(null)

  function setDocStatus(docId, status) {
    setDocStatuses((prev) => ({ ...prev, [docId]: status }))
  }

  const notVerifiedCount = beneficiary.requirements.filter(
    (r) => docStatuses[r.id] !== 'verified',
  ).length
  const canApprove = notVerifiedCount === 0

  function handleApprove() {
    if (!canApprove) return
    setToast({ message: 'Beneficiary approved! QR code generated.', type: 'success' })
  }

  function handleSaveDoc(docId) {
    setToast({ message: 'Document status saved.', type: 'success' })
  }

  return (
    <MobileLayout title="Review Documents" showBack backHref="/admin/reviews">
      <div className="py-4 max-w-2xl flex flex-col gap-4">

        {/* Profile summary */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-ink">{beneficiary.full_name}</p>
              <p className="text-xs text-ink-2 mt-0.5">{beneficiary.barangay} · {beneficiary.program}</p>
            </div>
            <StatusBadge status={beneficiary.status} size="md" />
          </div>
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
                  onClick={() => { setDocStatus(doc.id, 'verified'); handleSaveDoc(doc.id) }}
                  className={`flex-1 flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[44px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                    currentStatus === 'verified'
                      ? 'bg-success-bg text-success border-success/30'
                      : 'bg-white text-ink-2 border-border hover:border-success/50 hover:bg-success-bg/50'
                  }`}
                >
                  <CheckCircle size={14} aria-hidden="true" />
                  Verify
                </button>
                <button
                  type="button"
                  onClick={() => { setDocStatus(doc.id, 'incomplete'); handleSaveDoc(doc.id) }}
                  className={`flex-1 flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[44px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                    currentStatus === 'incomplete'
                      ? 'bg-warning-bg text-warning border-warning/30'
                      : 'bg-white text-ink-2 border-border hover:border-warning/50 hover:bg-warning-bg/50'
                  }`}
                >
                  <AlertCircle size={14} aria-hidden="true" />
                  Incomplete
                </button>
                <button
                  type="button"
                  onClick={() => { setDocStatus(doc.id, 'rejected'); handleSaveDoc(doc.id) }}
                  className={`flex-1 flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[44px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                    currentStatus === 'rejected'
                      ? 'bg-danger-bg text-danger border-danger/30'
                      : 'bg-white text-ink-2 border-border hover:border-danger/50 hover:bg-danger-bg/50'
                  }`}
                >
                  <XCircle size={14} aria-hidden="true" />
                  Reject
                </button>
              </div>
            </Card>
          )
        })}

        {/* Approve */}
        <div className="flex flex-col gap-1.5">
          <Button
            size="lg"
            variant="primary"
            className="gap-2"
            onClick={handleApprove}
            disabled={!canApprove}
            aria-disabled={!canApprove}
          >
            <ThumbsUp size={18} />
            Approve Beneficiary
          </Button>
          {!canApprove && (
            <p className="text-xs text-center text-ink-2">
              {notVerifiedCount} document{notVerifiedCount !== 1 ? 's' : ''} not yet verified
            </p>
          )}
        </div>
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </MobileLayout>
  )
}
