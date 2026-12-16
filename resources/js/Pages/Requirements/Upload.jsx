import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import DocumentTile from '../../Components/DocumentTile'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { beneficiaries } from '../../data/mock'

const MAX_FILE_BYTES = 5 * 1024 * 1024

export default function RequirementsUpload({ id }) {
  const beneficiary = beneficiaries.find((b) => b.id === Number(id)) ?? beneficiaries[0]

  const [previews, setPreviews]     = useState({})
  const [fileNames, setFileNames]   = useState({})
  const [errors, setErrors]         = useState({})
  const [toast, setToast]           = useState(null)

  function handleFileChange(docId) {
    return (e) => {
      const file = e.target.files[0]
      if (!file) return

      const isImage = file.type.startsWith('image/')
      const isPdf   = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')

      if (!isImage && !isPdf) {
        setErrors((prev) => ({ ...prev, [docId]: 'Unsupported file type. Use an image or PDF.' }))
        setPreviews((prev) => { const n = { ...prev }; delete n[docId]; return n })
        e.target.value = ''
        return
      }
      if (file.size > MAX_FILE_BYTES) {
        setErrors((prev) => ({ ...prev, [docId]: 'File is larger than 5 MB.' }))
        setPreviews((prev) => { const n = { ...prev }; delete n[docId]; return n })
        e.target.value = ''
        return
      }
      setErrors((prev) => { const n = { ...prev }; delete n[docId]; return n })
      setFileNames((prev) => ({ ...prev, [docId]: file.name }))
      setPreviews((prev) => ({ ...prev, [docId]: isPdf ? 'pdf' : URL.createObjectURL(file) }))
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (Object.keys(errors).length > 0) {
      setToast({ message: 'Fix the highlighted file errors first.', type: 'error' })
      return
    }
    if (Object.keys(previews).length === 0) {
      setToast({ message: 'Select at least one document.', type: 'error' })
      return
    }
    setToast({ message: 'Documents uploaded! Awaiting review.', type: 'success' })
    setPreviews({}); setFileNames({})
  }

  return (
    <MobileLayout title="Upload Requirements" showBack backHref={`/beneficiaries/${beneficiary.id}`}>
      <form onSubmit={handleSubmit} className="py-4 flex flex-col gap-4">
        <p className="text-sm text-gray-500">
          For <span className="font-semibold text-brand-dark">{beneficiary.full_name}</span>.
          Max 5 MB per file.
        </p>

        {/* 1 col phone, 2 col tablet, 3 col desktop — aspect-ratio preserved by DocumentTile */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {beneficiary.requirements.map((doc) => (
            <DocumentTile
              key={doc.id}
              doc={doc}
              preview={previews[doc.id]}
              fileName={fileNames[doc.id]}
              error={errors[doc.id]}
              onFileChange={handleFileChange(doc.id)}
            />
          ))}
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="lg" className="w-full md:w-auto md:px-10">
            Save Documents
          </Button>
        </div>
      </form>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </MobileLayout>
  )
}
