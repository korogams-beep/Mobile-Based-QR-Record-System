import { FileText, Image as ImageIcon, AlertCircle } from 'lucide-react'
import Card from './ui/Card'
import StatusBadge from './StatusBadge'

const typeLabels = {
  valid_id:           'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form:   'Application Form',
}

export default function DocumentTile({ doc, preview, fileName, error, onFileChange }) {
  const { type, status, remarks, file_url } = doc

  return (
    <Card className="p-4 flex flex-col gap-3">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-brand-700 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-sm text-ink">{typeLabels[type] ?? type}</span>
        </div>
        <StatusBadge status={status} type="document" />
      </div>

      {/* Preview area */}
      <div
        className={`w-full h-32 rounded-xl bg-surface border border-dashed flex items-center justify-center overflow-hidden ${
          error ? 'border-danger' : 'border-[#E6DEDA]'
        }`}
      >
        {preview === 'pdf' ? (
          <div className="flex flex-col items-center gap-1 px-3 text-center">
            <FileText size={28} className="text-brand-700" aria-hidden="true" />
            <span className="text-xs font-medium text-ink truncate max-w-full">{fileName}</span>
          </div>
        ) : preview ? (
          <img src={preview} alt="Document preview" className="h-full w-full object-cover rounded-xl" />
        ) : file_url ? (
          <img src={file_url} alt="Uploaded document" className="h-full w-full object-cover rounded-xl" />
        ) : (
          <ImageIcon size={28} className="text-ink-3" aria-hidden="true" />
        )}
      </div>

      {/* File error */}
      {error && (
        <div className="bg-[#FBE7E5] border border-[#E8C3C3] rounded-lg px-3 py-2 flex items-center gap-2">
          <AlertCircle size={15} className="text-danger shrink-0" aria-hidden="true" />
          <p className="text-xs font-medium text-danger">{error}</p>
        </div>
      )}

      {/* Admin remarks */}
      {remarks && (
        <div className="bg-[#FBEFD9] border border-[#B45309]/20 rounded-lg px-3 py-2">
          <p className="text-xs text-[#B45309]">
            <span className="font-semibold">Note:</span> {remarks}
          </p>
        </div>
      )}

      {/* Upload button */}
      {onFileChange && (
        <label className="flex items-center justify-center gap-2 text-sm font-medium text-brand-700 bg-brand-50 border border-brand-200 rounded-xl py-2.5 cursor-pointer min-h-[44px] hover:bg-brand-100 transition-colors duration-150 active:bg-brand-100">
          <ImageIcon size={15} aria-hidden="true" />
          {status === 'verified' ? 'Replace' : 'Upload / Capture'}
          <input
            type="file"
            accept="image/*,application/pdf"
            capture="environment"
            className="sr-only"
            onChange={onFileChange}
          />
        </label>
      )}
    </Card>
  )
}
