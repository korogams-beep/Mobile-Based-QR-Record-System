import { useState } from 'react'
import { router, usePage } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import StatusBadge from '../../Components/StatusBadge'
import { CheckCircle, XCircle, AlertCircle, ThumbsUp } from 'lucide-react'

const typeLabels = {
  valid_id:           'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form:   'Application Form',
}

export default function ReviewShow({ beneficiary }) {
  const { errors } = usePage().props

  const [remarks, setRemarks] = useState(
    Object.fromEntries(beneficiary.requirements.map((r) => [r.id, r.remarks ?? ''])),
  )
  // Track which doc id the last decide action targeted so we can show its error
  const [activeDocId, setActiveDocId] = useState(null)

  function decide(doc, decision) {
    setActiveDocId(doc.id)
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
        {beneficiary.requirements.map((doc) => (
          <Card key={doc.id} className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-ink">{typeLabels[doc.type]}</span>
              <StatusBadge status={doc.status} type="document" size="md" />
            </div>

            {/* Real file preview */}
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
            {errors.remarks && activeDocId === doc.id && (
              <p className="text-xs text-danger">{errors.remarks}</p>
            )}

            {/* Action buttons */}
            <div className="flex gap-2">
              {[
                { decision: 'verify',     label: 'Verify',     Icon: CheckCircle, activeClass: 'bg-success-bg text-success border-success/30',   inactiveClass: 'hover:border-success/50 hover:bg-success-bg/50' },
                { decision: 'incomplete', label: 'Incomplete', Icon: AlertCircle, activeClass: 'bg-warning-bg text-warning border-warning/30',   inactiveClass: 'hover:border-warning/50 hover:bg-warning-bg/50' },
                { decision: 'reject',     label: 'Reject',     Icon: XCircle,     activeClass: 'bg-danger-bg text-danger border-danger/30',     inactiveClass: 'hover:border-danger/50 hover:bg-danger-bg/50' },
              ].map(({ decision, label, Icon, activeClass, inactiveClass }) => {
                const statusMap = { verify: 'verified', incomplete: 'incomplete', reject: 'rejected' }
                const isActive = doc.status === statusMap[decision]
                return (
                  <button
                    key={decision}
                    type="button"
                    onClick={() => decide(doc, decision)}
                    className={`flex-1 flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[44px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                      isActive ? activeClass : `bg-white text-ink-2 border-border ${inactiveClass}`
                    }`}
                  >
                    <Icon size={14} aria-hidden="true" />
                    {label}
                  </button>
                )
              })}
            </div>
          </Card>
        ))}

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
    </MobileLayout>
  )
}
