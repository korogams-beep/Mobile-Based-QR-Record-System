import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import Can from '../../Components/Can'
import {
  Download, FileText, FileSpreadsheet,
  CheckCircle, Calendar, ChevronDown,
} from 'lucide-react'

const REPORT_TYPES = [
  { id: 'barangay',     label: 'Beneficiaries per Barangay' },
  { id: 'program',      label: 'Program Breakdown' },
  { id: 'requirements', label: 'Requirement Completion Status' },
  { id: 'trend',        label: 'Assistance Trends' },
]

const RANGES = [
  { id: 'month',   label: 'This month' },
  { id: '3months', label: 'Last 3 months' },
  { id: 'year',    label: 'This year' },
  { id: 'custom',  label: 'Custom range' },
]

function todayISO() {
  return new Date().toLocaleDateString('en-CA')
}

function rangeLabel(rangeId, custom) {
  if (rangeId === 'custom' && custom.from && custom.to) return `${custom.from} – ${custom.to}`
  return RANGES.find((r) => r.id === rangeId)?.label ?? rangeId
}

/**
 * Build the real export URL for one report type.
 * The browser navigates to this directly (plain <a href>), so the response
 * streams as a file download without going through Inertia.
 */
function exportUrl(type, format, range, custom) {
  const p = new URLSearchParams({ type, format, range })
  if (range === 'custom') {
    if (custom.from) p.set('from', custom.from)
    if (custom.to)   p.set('to',   custom.to)
  }
  return `/admin/reports/export?${p.toString()}`
}

export default function Reports() {
  const [selectedTypes, setSelectedTypes] = useState(['barangay'])
  const [range, setRange]                 = useState('year')
  const [custom, setCustom]               = useState({ from: '', to: todayISO() })
  const [format, setFormat]               = useState('pdf')

  function toggleType(id) {
    setSelectedTypes((prev) =>
      prev.includes(id)
        ? prev.length > 1 ? prev.filter((t) => t !== id) : prev
        : [...prev, id],
    )
  }

  const previewType  = REPORT_TYPES.find((t) => t.id === selectedTypes[0])?.label ?? ''
  const previewRange = rangeLabel(range, custom)
  const previewLine  = `${previewType}${selectedTypes.length > 1 ? ` + ${selectedTypes.length - 1} more` : ''}, ${previewRange}, ${format.toUpperCase()}`

  const customIncomplete = range === 'custom' && (!custom.from || !custom.to)

  return (
    <Can permission="reports.export">
      <MobileLayout title="Export Report" showBack backHref="/admin/analytics">
        <div className="py-4 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          {/* ── Left column: options ─────────────────────────────────── */}
          <div className="flex flex-col gap-4">

            {/* 1. Report type */}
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

            {/* 2. Date range */}
            <Card className="p-4 flex flex-col gap-3">
              <p className="text-sm font-semibold text-ink">Date range</p>
              <div className="grid grid-cols-2 gap-2">
                {RANGES.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRange(id)}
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

            {/* 3. Format */}
            <Card className="p-4 flex flex-col gap-3">
              <p className="text-sm font-semibold text-ink">Format</p>
              <div className="flex gap-3">
                {[
                  { id: 'pdf', Icon: FileText,        desc: 'Print-ready report' },
                  { id: 'csv', Icon: FileSpreadsheet,  desc: 'Excel / Google Sheets' },
                ].map(({ id, Icon, desc }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFormat(id)}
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
          </div>

          {/* ── Right column: preview + download links ───────────────── */}
          <div className="flex flex-col gap-4">

            <div className="flex items-center gap-2 px-1">
              <ChevronDown size={14} className="text-brand-700 shrink-0" />
              <p className="text-xs text-ink-3 italic">{previewLine}</p>
            </div>

            <Card className="p-4 flex flex-col gap-3">
              <p className="text-sm font-semibold text-ink">Download</p>

              {customIncomplete && (
                <p className="text-xs text-danger">Choose a start and end date for the custom range.</p>
              )}

              <div className="flex flex-col gap-2">
                {selectedTypes.map((typeId) => {
                  const typeLabel = REPORT_TYPES.find((t) => t.id === typeId)?.label ?? typeId
                  const href = customIncomplete ? '#' : exportUrl(typeId, format, range, custom)
                  const FileIcon = format === 'pdf' ? FileText : FileSpreadsheet
                  const fileName = `${typeId}-${new Date().getFullYear()}.${format}`

                  return (
                    <a
                      key={typeId}
                      href={href}
                      download
                      aria-disabled={customIncomplete}
                      onClick={customIncomplete ? (e) => e.preventDefault() : undefined}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 border transition-colors ${
                        customIncomplete
                          ? 'border-border bg-white opacity-40 cursor-not-allowed'
                          : 'border-border bg-brand-50 hover:border-brand-500'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileIcon size={16} className="text-brand-700 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-ink truncate">{fileName}</p>
                          <p className="text-xs text-ink-3 truncate">{typeLabel}</p>
                        </div>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 border border-brand-700 rounded-lg px-3 py-1.5 min-h-[36px] hover:bg-brand-700 hover:text-white transition-colors">
                        <Download size={13} />
                        Download
                      </span>
                    </a>
                  )
                })}
              </div>

              <p className="text-xs text-ink-2 leading-relaxed pt-1 border-t border-border">
                Send the downloaded file to the LGU/Auditor by email, or print it directly. The Auditor does not need an account.
              </p>

              {format === 'pdf' && !customIncomplete && selectedTypes.length === 1 && (
                <Button
                  variant="secondary"
                  size="md"
                  className="gap-2 w-full"
                  onClick={() => {
                    const w = window.open(exportUrl(selectedTypes[0], 'pdf', range, custom), '_blank')
                    if (w) w.focus()
                  }}
                >
                  <FileText size={16} />
                  Open PDF to Print
                </Button>
              )}
            </Card>
          </div>
        </div>
      </MobileLayout>
    </Can>
  )
}
