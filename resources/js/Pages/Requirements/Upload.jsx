import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import DocumentTile from '../../Components/DocumentTile'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { beneficiaries } from '../../data/mock'

export default function RequirementsUpload({ id }) {
  const beneficiary = beneficiaries.find((b) => b.id === Number(id)) ?? beneficiaries[0]

  const [previews, setPreviews] = useState({})
  const [toast, setToast] = useState(null)

  function handleFileChange(docId) {
    return (e) => {
      const file = e.target.files[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      setPreviews((prev) => ({ ...prev, [docId]: url }))
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (Object.keys(previews).length === 0) {
      setToast({ message: 'Please select at least one document.', type: 'error' })
      return
    }
    setToast({ message: 'Documents uploaded! Awaiting review.', type: 'success' })
    setPreviews({})
  }

  return (
    <MobileLayout
      title="Upload Requirements"
      showBack
      backHref={`/beneficiaries/${beneficiary.id}`}
    >
      <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
        <p className="text-sm text-gray-500">
          For <span className="font-semibold text-brand-dark">{beneficiary.full_name}</span>.
          Use your phone camera or choose a file. Max 5 MB per photo.
        </p>

        {beneficiary.requirements.map((doc) => (
          <DocumentTile
            key={doc.id}
            doc={doc}
            preview={previews[doc.id]}
            onFileChange={handleFileChange(doc.id)}
          />
        ))}

        <Button type="submit" size="lg">
          Save Documents
        </Button>
      </form>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </MobileLayout>
  )
}
