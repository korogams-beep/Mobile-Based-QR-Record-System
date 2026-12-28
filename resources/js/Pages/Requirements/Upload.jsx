import { useState } from 'react'
import { router } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import DocumentTile from '../../Components/DocumentTile'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { Loader } from 'lucide-react'

const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

// Allowed MIME types — explicitly excludes gif and other image/* types
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
])

// Allowed extensions as a fallback when MIME is unreliable (some browsers/OS)
const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.docx'])

function isAllowed(file) {
  if (ALLOWED_TYPES.has(file.type)) return true
  const ext = '.' + file.name.split('.').pop().toLowerCase()
  return ALLOWED_EXTS.has(ext)
}

function previewType(file) {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) return 'pdf'
  if (file.name.toLowerCase().endsWith('.docx')) return 'docx'
  return null // image — use object URL
}

export default function RequirementsUpload({ beneficiary }) {
  const [files, setFiles]         = useState({})
  const [previews, setPreviews]   = useState({})
  const [fileNames, setFileNames] = useState({})
  const [fileErrors, setFileErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast]         = useState(null)

  function handleFileChange(docId) {
    return (e) => {
      const file = e.target.files[0]
      if (!file) return

      if (!isAllowed(file)) {
        setFileErrors((prev) => ({
          ...prev,
          [docId]: 'Only JPG, PNG, WEBP, PDF, or DOCX files are accepted. GIF and other types are not allowed.',
        }))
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

      const pType = previewType(file)
      setFileErrors((prev) => { const n = { ...prev }; delete n[docId]; return n })
      setFiles((prev) => ({ ...prev, [docId]: file }))
      setFileNames((prev) => ({ ...prev, [docId]: file.name }))
      setPreviews((prev) => ({
        ...prev,
        [docId]: pType ?? URL.createObjectURL(file),
      }))
    }
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (Object.keys(fileErrors).length > 0) {
      setToast({ message: 'Fix the highlighted file errors first.', type: 'error' })
      return
    }
    if (Object.keys(files).length === 0) {
      setToast({ message: 'Select at least one document to upload.', type: 'error' })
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
        onError: (errors) => {
          setSubmitting(false)
          // Surface server-side file errors back to the tiles
          const nextErrors = {}
          Object.entries(errors).forEach(([key, msg]) => {
            // key is e.g. "files.42" — extract the doc id
            const match = key.match(/^files\.(\d+)$/)
            if (match) nextErrors[match[1]] = msg
          })
          if (Object.keys(nextErrors).length > 0) setFileErrors(nextErrors)
          else setToast({ message: Object.values(errors)[0] ?? 'Upload failed.', type: 'error' })
        },
      }
    )
  }

  return (
    <MobileLayout title="Upload Requirements" showBack backHref={`/beneficiaries/${beneficiary.id}`}>
      <form onSubmit={handleSubmit} className="py-4 flex flex-col gap-4">
        <p className="text-sm text-ink-2">
          For <span className="font-semibold text-ink">{beneficiary.full_name}</span>.
          Accepted: JPG, PNG, WEBP, PDF, DOCX — max 5 MB each.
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
          <Button
            type="submit"
            size="lg"
            className="w-full md:w-auto md:px-10 gap-2"
            disabled={submitting}
          >
            {submitting && <Loader size={16} className="animate-spin" aria-hidden="true" />}
            {submitting ? 'Saving…' : 'Save Documents'}
          </Button>
        </div>
      </form>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </MobileLayout>
  )
}
