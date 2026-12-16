import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import StatusBadge from '../../Components/StatusBadge'
import Toast from '../../Components/ui/Toast'
import { beneficiaries } from '../../data/mock'
import { CheckCircle, XCircle, AlertCircle, ThumbsUp } from 'lucide-react'

const typeLabels = {
  valid_id: 'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form: 'Application Form',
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
              <p className="font-bold text-brand-dark">{beneficiary.full_name}</p>
              <p className="text-xs text-gray-500 mt-0.5">{beneficiary.barangay} · {beneficiary.program}</p>
            </div>
            <StatusBadge status={beneficiary.status} size="md" />
          </div>
        </Card>

        {/* Documents */}
        {beneficiary.requirements.map((doc) => (
          <Card key={doc.id} className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-brand-dark">{typeLabels[doc.type]}</span>
              <StatusBadge status={docStatuses[doc.id]} type="document" size="md" />
            </div>

            {/* Doc placeholder */}
            <div className="w-full h-28 rounded-xl bg-surface border border-dashed border-rose-200 flex items-center justify-center text-xs text-gray-400">
              Document preview
            </div>

            {/* Remarks */}
            <textarea
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand hover:border-brand-bright resize-none transition-colors"
              rows={2}
              placeholder="Remarks (optional for Verified, required for Incomplete/Rejected)…"
              value={remarks[doc.id]}
              onChange={(e) => setRemarks((prev) => ({ ...prev, [doc.id]: e.target.value }))}
            />

            {/* Action buttons — left-border tint shows outcome at a glance before pressing */}
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={docStatuses[doc.id] === 'verified' ? 'primary' : 'secondary'}
                className={`flex-1 gap-1 border-l-4 ${
                  docStatuses[doc.id] === 'verified'
                    ? 'border-l-green-600'
                    : 'border-l-green-300'
                }`}
                onClick={() => { setDocStatus(doc.id, 'verified'); handleSaveDoc(doc.id) }}
              >
                <CheckCircle size={14} />
                Verify
              </Button>
              <Button
                type="button"
                size="sm"
                variant={docStatuses[doc.id] === 'incomplete' ? 'gold' : 'secondary'}
                className={`flex-1 gap-1 border-l-4 ${
                  docStatuses[doc.id] === 'incomplete'
                    ? 'border-l-amber-500'
                    : 'border-l-amber-300'
                }`}
                onClick={() => { setDocStatus(doc.id, 'incomplete'); handleSaveDoc(doc.id) }}
              >
                <AlertCircle size={14} />
                Incomplete
              </Button>
              <Button
                type="button"
                size="sm"
                variant={docStatuses[doc.id] === 'rejected' ? 'danger' : 'secondary'}
                className={`flex-1 gap-1 border-l-4 ${
                  docStatuses[doc.id] === 'rejected'
                    ? 'border-l-brand-dark'
                    : 'border-l-rose-300'
                }`}
                onClick={() => { setDocStatus(doc.id, 'rejected'); handleSaveDoc(doc.id) }}
              >
                <XCircle size={14} />
                Reject
              </Button>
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
            <p className="text-xs text-center text-gray-500">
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
