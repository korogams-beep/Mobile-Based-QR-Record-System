import { useState } from 'react'
import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import StatCard from '../../Components/StatCard'
import BarChartCard from '../../Components/charts/BarChartCard'
import PieChartCard from '../../Components/charts/PieChartCard'
import LineChartCard from '../../Components/charts/LineChartCard'
import Button from '../../Components/ui/Button'
import Card from '../../Components/ui/Card'
import Select from '../../Components/ui/Select'
import Can from '../../Components/Can'
import { analytics, barangays, programs } from '../../data/mock'
import {
  Users, CheckCircle, Clock, DollarSign,
  Download, SlidersHorizontal, ArrowRight, X,
} from 'lucide-react'

const DATE_RANGES = ['This month', '3 months', 'This year', 'Custom']

export default function Analytics() {
  const { totals, per_barangay, per_program, requirement_status, trend } = analytics

  const [showFilters, setShowFilters] = useState(false)
  const [dateRange, setDateRange]     = useState('This year')
  const [barangay, setBarangay]       = useState('')
  const [program, setProgram]         = useState('')
  const [applied, setApplied]         = useState({ dateRange: 'This year', barangay: '', program: '' })

  function applyFilters() {
    setApplied({ dateRange, barangay, program })
    setShowFilters(false)
  }

  function resetFilters() {
    setDateRange('This year'); setBarangay(''); setProgram('')
    setApplied({ dateRange: 'This year', barangay: '', program: '' })
    setShowFilters(false)
  }

  const filterSummary = [
    applied.dateRange,
    applied.barangay || null,
    applied.program  || null,
  ].filter(Boolean).join(' · ')

  return (
    <MobileLayout title="Analytics">
      <div className="py-4 flex flex-col gap-4">

        {/* ── Page header row ────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13px] text-gray-500 truncate max-w-xs">{filterSummary}</p>

          <div className="flex items-center gap-2 shrink-0">
            {/* Filter button — always visible */}
            <button
              type="button"
              onClick={() => setShowFilters(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3 py-1.5 text-xs font-semibold text-brand-dark hover:border-brand-bright transition-colors min-h-[36px]"
            >
              <SlidersHorizontal size={14} />
              Filters
            </button>

            {/* Export button — desktop stays in header, mobile stays in page */}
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

        {/* Export button for phone / tablet — full width, below header */}
        <Can permission="reports.export">
          <Link href="/admin/reports" className="lg:hidden">
            <Button variant="secondary" size="md" className="gap-2 w-full">
              <Download size={16} />
              Export Report
            </Button>
          </Link>
        </Can>

        {/* ── Stat cards
              Phone:   2×2 grid
              Tablet:  2×2
              Desktop: 4-column row ───────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Total Beneficiaries" value={totals.beneficiaries} icon={Users}       color="text-brand-dark" />
          <StatCard label="Approved"             value={totals.approved}      icon={CheckCircle} color="text-green-600" />
          <StatCard label="Pending"              value={totals.pending}       icon={Clock}       color="text-yellow-600" />
          <StatCard
            label="Total Assistance"
            value={`₱${totals.assistance_amount.toLocaleString()}`}
            icon={DollarSign}
            color="text-gold"
          />
        </div>

        {/* ── Charts grid
              Phone:   1 column
              Tablet:  2 columns
              Desktop: 12-col CSS grid — bar 8 cols, pie 4 cols on row 1
                                          pie 4 cols, line 8 cols on row 2 ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">

          {/* Bar: Beneficiaries per Barangay  — lg: col-span-8 */}
          <div className="md:col-span-1 lg:col-span-8">
            <BarChartCard
              title="Beneficiaries per Barangay"
              data={per_barangay}
              dataKey="count"
              nameKey="name"
              color="#9B1C23"
              height={260}
            />
          </div>

          {/* Pie: Program Breakdown  — lg: col-span-4 */}
          <div className="md:col-span-1 lg:col-span-4">
            <PieChartCard
              title="Program Breakdown"
              data={per_program}
              nameKey="name"
              dataKey="count"
              height={260}
            />
          </div>

          {/* Pie: Requirement Status  — lg: col-span-4 */}
          <div className="md:col-span-1 lg:col-span-4">
            <PieChartCard
              title="Requirement Status"
              data={requirement_status}
              nameKey="status"
              dataKey="count"
              height={260}
            />
          </div>

          {/* Line: Assistance Trend  — lg: col-span-8 */}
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
          <Card className="p-4 flex items-center justify-between gap-2 hover:border-brand-bright transition-colors">
            <div>
              <p className="text-sm font-semibold text-ink">Repeat-claim attempts blocked</p>
              <p className="text-xs text-gray-500">2 this month</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand shrink-0">
              View logs <ArrowRight size={16} />
            </span>
          </Card>
        </Link>
      </div>

      {/* ── Filters panel
            Phone / tablet: bottom sheet
            Desktop:        right-side drawer (still max-w-sm so it doesn't eat the layout) ── */}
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
            {/* Handle / close */}
            <div className="flex items-center justify-between">
              <div className="lg:hidden w-10 h-1 rounded-full bg-gray-300 mx-auto" />
              <h2 className="text-base font-bold text-ink">Filters</h2>
              <button onClick={() => setShowFilters(false)} aria-label="Close filters" className="p-1 rounded-lg hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            {/* Date range chips */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Date range</p>
              <div className="flex flex-wrap gap-2">
                {DATE_RANGES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setDateRange(r)}
                    className={`h-9 px-3 rounded-full text-xs font-semibold transition-colors ${
                      dateRange === r
                        ? 'bg-brand text-white'
                        : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-bright'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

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
