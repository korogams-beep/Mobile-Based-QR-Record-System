import { useState, useCallback } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import Can from '../../Components/Can'
import {
  Download, FileText, FileSpreadsheet,
  CheckCircle, Printer, Calendar, ChevronDown,
  Loader,
} from 'lucide-react'

// ─── Report type options ──────────────────────────────────────────────────────
const REPORT_TYPES = [
  { id: 'barangay',     label: 'Beneficiaries per Barangay',  slug: 'beneficiaries-per-barangay' },
  { id: 'program',      label: 'Program Breakdown',            slug: 'program-breakdown' },
  { id: 'requirements', label: 'Requirement Completion Status', slug: 'requirement-completion' },
  { id: 'trend',        label: 'Assistance Trends',            slug: 'assistance-trends' },
]

// ─── Date range options ───────────────────────────────────────────────────────
const RANGES = [
  { id: 'month',   label: 'This month' },
  { id: '3months', label: 'Last 3 months' },
  { id: 'year',    label: 'This year' },
  { id: 'custom',  label: 'Custom range' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────
function todayISO() {
  return new Date().toISOString().split('T')[0]
}

function rangeLabel(rangeId, custom) {
  if (rangeId === 'custom' && custom.from && custom.to) return `${custom.from} – ${custom.to}`
  return RANGES.find((r) => r.id === rangeId)?.label ?? rangeId
}

function buildFileName(typeId, rangeId, format) {
  const slug = REPORT_TYPES.find((t) => t.id === typeId)?.slug ?? 'report'
  const year = new Date().getFullYear()
  return `${slug}-${year}.${format}`
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Reports() {
  const [selectedTypes, setSelectedTypes] = useState(['barangay'])
  const [range, setRange]                 = useState('year')
  const [custom, setCustom]               = useState({ from: '', to: todayISO() })
  const [format, setFormat]               = useState('pdf')
  const [status, setStatus]               = useState('idle') // idle | loading | done
  const [resultFiles, setResultFiles]     = useState([])
  const [toast, setToast]                 = useState(null)

  // Toggle a report type. At least one must stay selected.
  function toggleType(id) {
    setSelectedTypes((prev) => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter((t) => t !== id) : prev
      return [...prev, id]
    })
    setStatus('idle')
    setResultFiles([])
  }

  function handleRangeChange(id) {
    setRange(id)
    setStatus('idle')
    setResultFiles([])
  }

  function handleFormatChange(f) {
    setFormat(f)
    setStatus('idle')
    setResultFiles([])
  }

  // Preview line — show first selected type + range + format
  const previewType  = REPORT_TYPES.find((t) => t.id === selectedTypes[0])?.label ?? ''
  const previewRange = rangeLabel(range, custom)
  const previewLine  = `${previewType}${selectedTypes.length > 1 ? ` + ${selectedTypes.length - 1} more` : ''}, ${previewRange}, ${format.toUpperCase()}`

  // Fake export
  const handleExport = useCallback(() => {
    if (range === 'custom' && (!custom.from || !custom.to)) {
      setToast({ message: 'Please choose a start and end date.', type: 'error' })
      return
    }
    setStatus('loading')
    setResultFiles([])
    setTimeout(() => {
      const files = selectedTypes.map((id) => ({
        name: buildFileName(id, range, format),
        label: REPORT_TYPES.find((t) => t.id === id)?.label ?? id,
      }))
      setResultFiles(files)
      setStatus('done')
    }, 1100)
  }, [selectedTypes, range, custom, format])

  function handleFakeDownload(fileName) {
    setToast({ message: `"${fileName}" saved to your downloads. (Demo — no real file.)`, type: 'success' })
  }

  function handlePrint() {
    setToast({ message: 'Print is not connected in this demo.', type: 'error' })
  }

  const isLoading = status === 'loading'
  const isDone    = status === 'done'

  return (
    <Can permission="reports.export">
      <MobileLayout title="Export Report" showBack backHref="/admin/analytics">
        {/* Desktop: 2-column (options left, preview/result right). Phone: 1-column */}
        <div className="py-4 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          {/* ── Left column: options ──────────────────────────────────── */}
          <div className="flex flex-col gap-4">

            {/* ── 1. Report type ─────────────────────────────────────────── */}
            <Card className="p-4 flex flex-col gap-3">
              <p className="text-sm font-semibold text-ink">Report type</p>
              <p className="text-xs text-ink-3">Select one or more.</p>
              <div className="flex flex-col gap-2">
                {REPORT_TYPES.map(({ id, label }) => {
                  const active = selectedTypes.includes(id)
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleType(id)}
                      className={`flex items-center gap-3 w-full rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                        active
                          ? 'border-brand-700 bg-brand-50 text-ink'
                          : 'border-border text-ink-2 hover:border-brand-700 hover:bg-brand-50'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                        active ? 'bg-brand-700 border-brand-700' : 'border-ink-3'
                      }`}>
                        {active && <CheckCircle size={12} className="text-white" />}
                      </span>
                      {label}
                    </button>
                  )
                })}
              </div>
            </Card>

            {/* ── 2. Date range ──────────────────────────────────────────── */}
            <Card className="p-4 flex flex-col gap-3">
              <p className="text-sm font-semibold text-ink">Date range</p>
              <div className="grid grid-cols-2 gap-2">
                {RANGES.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleRangeChange(id)}
                    className={`rounded-xl border-2 px-3 py-2.5 text-sm font-medium transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                      range === id
                        ? 'border-brand-700 bg-brand-50 text-ink'
                        : 'border-border text-ink-2 hover:border-brand-700'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Custom date inputs */}
              {range === 'custom' && (
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-brand-700 shrink-0" />
                    <span className="text-xs text-ink-3 w-10">From</span>
                    <input
                      type="date"
                      value={custom.from}
                      max={custom.to || todayISO()}
                      onChange={(e) => setCustom((p) => ({ ...p, from: e.target.value }))}
                      className="flex-1 rounded-xl border border-border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 min-h-[44px] bg-white text-ink"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-brand-700 shrink-0" />
                    <span className="text-xs text-ink-3 w-10">To</span>
                    <input
                      type="date"
                      value={custom.to}
                      min={custom.from}
                      max={todayISO()}
                      onChange={(e) => setCustom((p) => ({ ...p, to: e.target.value }))}
                      className="flex-1 rounded-xl border border-border px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 min-h-[44px] bg-white text-ink"
                    />
                  </div>
                </div>
              )}
            </Card>

            {/* ── 3. Format ──────────────────────────────────────────────── */}
            <Card className="p-4 flex flex-col gap-3">
              <p className="text-sm font-semibold text-ink">Format</p>
              <div className="flex gap-3">
                {[
                  { id: 'pdf', Icon: FileText,       desc: 'Print-ready report' },
                  { id: 'csv', Icon: FileSpreadsheet, desc: 'Excel / Google Sheets' },
                ].map(({ id, Icon, desc }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleFormatChange(id)}
                    className={`flex-1 flex flex-col items-center gap-1.5 p-4 rounded-xl border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                      format === id
                        ? 'border-brand-700 bg-brand-50 text-ink'
                        : 'border-border text-ink-3 hover:border-brand-700'
                    }`}
                  >
                    <Icon size={28} />
                    <span className="font-semibold text-sm uppercase">{id}</span>
                    <span className="text-xs text-center leading-tight">{desc}</span>
                  </button>
                ))}
              </div>
            </Card>

            {/* ── Export button ──────────────────────────────────────────── */}
            <Button
              size="lg"
              className="gap-2"
              onClick={handleExport}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <Download size={18} />
                  Export Report
                </>
              )}
            </Button>
          </div>{/* end left column */}

          {/* ── Right column: preview line + result ──────────────────── */}
          <div className="flex flex-col gap-4">
            {/* Preview line */}
            <div className="flex items-center gap-2 px-1">
              <ChevronDown size={14} className="text-brand-700 shrink-0" />
              <p className="text-xs text-ink-3 italic">{previewLine}</p>
            </div>

            {isDone && resultFiles.length > 0 && (
              <Card className="p-4 flex flex-col gap-3">
                {/* Report ready — success state with icon */}
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="text-success shrink-0" aria-hidden="true" />
                  <p className="text-sm font-semibold text-success">
                    {resultFiles.length === 1 ? 'Report ready' : `${resultFiles.length} reports ready`}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  {resultFiles.map(({ name, label }) => (
                    <div
                      key={name}
                      className="flex items-center justify-between gap-3 bg-brand-50 rounded-xl px-3 py-2.5 border border-border"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {format === 'pdf'
                          ? <FileText size={16} className="text-brand-700 shrink-0" />
                          : <FileSpreadsheet size={16} className="text-brand-700 shrink-0" />
                        }
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-ink truncate">{name}</p>
                          <p className="text-xs text-ink-3 truncate">{label}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleFakeDownload(name)}
                        className="shrink-0 flex items-center gap-1 text-xs font-semibold text-brand-700 bg-brand-50 border border-brand-700 rounded-lg px-3 py-2 min-h-[36px] hover:bg-brand-700 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1"
                      >
                        <Download size={13} />
                        Download
                      </button>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-ink-2 leading-relaxed pt-1 border-t border-border">
                  Send the downloaded file to the LGU/Auditor by email, or print it and hand it over. The Auditor does not need an account.
                </p>

                <Button variant="secondary" size="md" className="gap-2 w-full" onClick={handlePrint}>
                  <Printer size={16} />
                  Print
                </Button>
              </Card>
            )}
          </div>{/* end right column */}
        </div>{/* end grid */}

        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </MobileLayout>
    </Can>
  )
}
