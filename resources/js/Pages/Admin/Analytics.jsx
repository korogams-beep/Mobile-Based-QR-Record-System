import { useState } from 'react'
import { Link, router } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import StatCard from '../../Components/StatCard'
import BarChartCard from '../../Components/charts/BarChartCard'
import PieChartCard from '../../Components/charts/PieChartCard'
import LineChartCard from '../../Components/charts/LineChartCard'
import Button from '../../Components/ui/Button'
import Card from '../../Components/ui/Card'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Can from '../../Components/Can'
import {
  Users, CheckCircle, Clock, DollarSign,
  Download, SlidersHorizontal, ArrowRight, X,
} from 'lucide-react'

// Keys sent to and returned from the server
const RANGE_OPTIONS = [
  { key: 'month',   label: 'This month' },
  { key: '3months', label: '3 months' },
  { key: 'year',    label: 'This year' },
  { key: 'custom',  label: 'Custom' },
]

export default function Analytics({
  totals,
  per_barangay  = [],
  per_program   = [],
  requirement_status = [],
  trend         = [],
  filters       = {},
  barangays     = [],
  programs      = [],
  blockedThisMonth = 0,
}) {
  const [showFilters, setShowFilters] = useState(false)

  // Local panel state — initialised from server-reflected filters
  const [range,    setRange]    = useState(filters.range    ?? 'year')
  const [barangay, setBarangay] = useState(filters.barangay ?? '')
  const [program,  setProgram]  = useState(filters.program  ?? '')
  const [from,     setFrom]     = useState(filters.from     ?? '')
  const [to,       setTo]       = useState(filters.to       ?? '')

  function applyFilters() {
    const params = { range }
    if (barangay) params.barangay = barangay
    if (program)  params.program  = program
    if (range === 'custom') {
      if (from) params.from = from
      if (to)   params.to   = to
    }
    router.get('/admin/analytics', params, { preserveState: false })
    setShowFilters(false)
  }

  function resetFilters() {
    setRange('year'); setBarangay(''); setProgram(''); setFrom(''); setTo('')
    router.get('/admin/analytics', {}, { preserveState: false })
    setShowFilters(false)
  }

  const filterSummary = [
    RANGE_OPTIONS.find((r) => r.key === (filters.range ?? 'year'))?.label ?? 'This year',
    filters.barangay || null,
    filters.program  || null,
  ].filter(Boolean).join(' · ')

  return (
    <MobileLayout title="Analytics">
      <div className="py-4 flex flex-col gap-4">

        {/* Page header row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-ink-2 truncate max-w-xs">{filterSummary}</p>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowFilters(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-500 transition-colors duration-150 min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
            >
              <SlidersHorizontal size={14} />
              Filters
            </button>

            <Can permission="reports.export">
              <Link href="/admin/reports">
                <Button variant="secondary" size="sm" className="gap-1.5 hidden lg:inline-flex">
                  <Download size={14} />
                  Export
                </Button>
              </Link>
            </Can>
          </div>
        </div>

        {/* Export button for phone / tablet */}
        <Can permission="reports.export">
          <Link href="/admin/reports" className="lg:hidden">
            <Button variant="secondary" size="md" className="gap-2 w-full">
              <Download size={16} />
              Export Report
            </Button>
          </Link>
        </Can>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Total Beneficiaries" value={totals.beneficiaries} icon={Users}       color="text-brand-700" />
          <StatCard label="Approved"             value={totals.approved}      icon={CheckCircle} color="text-success" />
          <StatCard label="Pending"              value={totals.pending}       icon={Clock}       color="text-warning" />
          <StatCard
            label="Total Assistance"
            value={`₱${totals.assistance_amount.toLocaleString()}`}
            icon={DollarSign}
            color="text-brand-700"
          />
        </div>

        {/* Charts grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
          <div className="md:col-span-1 lg:col-span-8">
            <BarChartCard
              title="Beneficiaries per Barangay"
              data={per_barangay}
              dataKey="count"
              nameKey="name"
              color="#8C1C28"
              height={260}
            />
          </div>

          <div className="md:col-span-1 lg:col-span-4">
            <PieChartCard
              title="Program Breakdown"
              data={per_program}
              nameKey="name"
              dataKey="count"
              height={260}
            />
          </div>

          <div className="md:col-span-1 lg:col-span-4">
            <PieChartCard
              title="Requirement Status"
              data={requirement_status}
              nameKey="status"
              dataKey="count"
              height={260}
            />
          </div>

          <div className="md:col-span-1 lg:col-span-8">
            <LineChartCard
              title="Monthly Assistance Released (₱)"
              data={trend}
              dataKey="amount"
              nameKey="month"
              height={260}
            />
          </div>
        </div>

        {/* Repeat-claim / assistance log shortcut */}
        <Link href="/admin/assistance">
          <Card className="p-4 flex items-center justify-between gap-2 hover:border-brand-500 transition-colors duration-150">
            <div>
              <p className="text-sm font-semibold text-ink">Repeat-claim attempts blocked</p>
              <p className="text-xs text-ink-2">{blockedThisMonth} this month</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 shrink-0">
              View logs <ArrowRight size={15} />
            </span>
          </Card>
        </Link>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div
          className="fixed inset-0 z-40 bg-ink/50 flex items-end justify-center lg:items-start lg:justify-end"
          onClick={() => setShowFilters(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-[20px] p-5 flex flex-col gap-4 shadow-xl
                        lg:rounded-none lg:rounded-l-2xl lg:mt-16 lg:mr-0 lg:max-w-sm lg:h-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="lg:hidden w-10 h-1 rounded-full bg-border mx-auto" />
              <h2 className="text-base font-bold text-ink">Filters</h2>
              <button
                onClick={() => setShowFilters(false)}
                aria-label="Close filters"
                className="p-1 rounded-lg hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700"
              >
                <X size={18} className="text-ink-2" />
              </button>
            </div>

            {/* Date range chips */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-ink-2">Date range</p>
              <div className="flex flex-wrap gap-2">
                {RANGE_OPTIONS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRange(key)}
                    className={`h-9 px-3 rounded-full text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1 ${
                      range === key
                        ? 'bg-brand-700 text-white'
                        : 'bg-white border border-border text-ink-2 hover:border-brand-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom date inputs — only shown when Custom is selected */}
            {range === 'custom' && (
              <div className="flex gap-3">
                <Input
                  label="From"
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
                <Input
                  label="To"
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  min={from || undefined}
                />
              </div>
            )}

            <Select label="Barangay" value={barangay} onChange={(e) => setBarangay(e.target.value)}>
              <option value="">All barangays</option>
              {barangays.map((b) => <option key={b} value={b}>{b}</option>)}
            </Select>

            <Select label="Program" value={program} onChange={(e) => setProgram(e.target.value)}>
              <option value="">All programs</option>
              {programs.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
            </Select>

            <div className="flex flex-col gap-1.5 pt-1">
              <Button size="lg" onClick={applyFilters}>Apply Filters</Button>
              <Button variant="ghost" size="sm" className="w-full" onClick={resetFilters}>Reset</Button>
            </div>
          </div>
        </div>
      )}
    </MobileLayout>
  )
}
