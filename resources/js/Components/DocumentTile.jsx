import { FileText, Image as ImageIcon } from 'lucide-react'
import Card from './ui/Card'
import StatusBadge from './StatusBadge'

const typeLabels = {
  valid_id:          'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form:  'Application Form',
}

export default function DocumentTile({ doc, preview, onFileChange }) {
  const { type, status, remarks, file_url } = doc

  return (
    <Card className="p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText size={18} className="text-brand-dark" />
          <span className="font-semibold text-sm text-brand-dark">{typeLabels[type] ?? type}</span>
        </div>
        <StatusBadge status={status} type="document" />
      </div>

      {/* Preview area */}
      <div className="w-full h-32 rounded-xl bg-surface border border-dashed border-rose-200 flex items-center justify-center overflow-hidden">
        {preview ? (
          <img src={preview} alt="preview" className="h-full w-full object-cover rounded-xl" />
        ) : file_url ? (
          <img src={file_url} alt="document" className="h-full w-full object-cover rounded-xl" />
        ) : (
          <ImageIcon size={32} className="text-rose-200" />
        )}
      </div>

      {/* Remarks banner — danger fill for rejected/incomplete notes */}
      {remarks && (
        <p className="text-xs text-danger bg-brand-tint rounded-lg px-3 py-2 border border-rose-200">
          <span className="font-semibold">Remarks:</span> {remarks}
        </p>
      )}

      {onFileChange && (
        <label className="flex items-center justify-center gap-2 text-sm font-medium text-brand bg-surface border border-brand rounded-xl py-2.5 cursor-pointer min-h-[44px] hover:bg-brand-tint transition-colors active:bg-brand-tint">
          <ImageIcon size={16} />
          {status === 'verified' ? 'Replace' : 'Upload / Capture'}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={onFileChange}
          />
        </label>
      )}
    </Card>
  )
}
