import { useState } from 'react'
import { router } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import DocumentTile from '../../Components/DocumentTile'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { Loader } from 'lucide-react'

const MAX_FILE_BYTES = 5 * 1024 * 1024

export default function RequirementsUpload({ beneficiary }) {
  const [files, setFiles]       = useState({})
  const [previews, setPreviews] = useState({})
  const [fileNames, setFileNames] = useState({})
  const [fileErrors, setFileErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast]       = useState(null)

  function handleFileChange(docId) {
    return (e) => {
      const file = e.target.files[0]
      if (!file) return

      const isImage = file.type.startsWith('image/')
      const isPdf   = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')

      if (!isImage && !isPdf) {
        setFileErrors((prev) => ({ ...prev, [docId]: 'Unsupported file type. Use an image or PDF.' }))
        setFiles((prev) => { const n = { ...prev }; delete n[docId]; return n })
        setPreviews((prev) => { const n = { ...prev }; delete n[docId]; return n })
        e.target.value = ''
        return
      }
      if (file.size > MAX_FILE_BYTES) {
        setFileErrors((prev) => ({ ...prev, [docId]: 'File is larger than 5 MB.' }))
        setFiles((prev) => { const n = { ...prev }; delete n[docId]; return n })
        setPreviews((prev) => { const n = { ...prev }; delete n[docId]; return n })
        e.target.value = ''
        return
      }

      setFileErrors((prev) => { const n = { ...prev }; delete n[docId]; return n })
      setFiles((prev) => ({ ...prev, [docId]: file }))
      setFileNames((prev) => ({ ...prev, [docId]: file.name }))
      setPreviews((prev) => ({ ...prev, [docId]: isPdf ? 'pdf' : URL.createObjectURL(file) }))
    }
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (Object.keys(fileErrors).length > 0) {
      setToast({ message: 'Fix the highlighted file errors first.', type: 'error' })
      return
    }
    if (Object.keys(files).length === 0) {
      setToast({ message: 'Select at least one document.', type: 'error' })
      return
    }

    setSubmitting(true)
    router.post(
      `/beneficiaries/${beneficiary.id}/requirements`,
      { files },
      {
        forceFormData: true,
        onSuccess: () => {
          setFiles({}); setPreviews({}); setFileNames({})
          setSubmitting(false)
        },
        onError: () => setSubmitting(false),
      }
    )
  }

  return (
    <MobileLayout title="Upload Requirements" showBack backHref={`/beneficiaries/${beneficiary.id}`}>
      <form onSubmit={handleSubmit} className="py-4 flex flex-col gap-4">
        <p className="text-sm text-ink-2">
          For <span className="font-semibold text-ink">{beneficiary.full_name}</span>.
          Max 5 MB per file.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {beneficiary.requirements.map((doc) => (
            <DocumentTile
              key={doc.id}
              doc={doc}
              preview={previews[doc.id]}
              fileName={fileNames[doc.id]}
              error={fileErrors[doc.id]}
              onFileChange={handleFileChange(doc.id)}
            />
          ))}
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="lg" className="w-full md:w-auto md:px-10 gap-2" disabled={submitting}>
            {submitting && <Loader size={16} className="animate-spin" aria-hidden="true" />}
            {submitting ? 'Saving…' : 'Save Documents'}
          </Button>
        </div>
      </form>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </MobileLayout>
  )
}
