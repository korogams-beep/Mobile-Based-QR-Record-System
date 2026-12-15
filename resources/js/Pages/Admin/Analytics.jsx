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
import { Users, CheckCircle, Clock, DollarSign, Download, SlidersHorizontal, ArrowRight } from 'lucide-react'

const DATE_RANGES = ['This month', '3 months', 'This year', 'Custom']

export default function Analytics() {
  const { totals, per_barangay, per_program, requirement_status, trend } = analytics

  const [showFilters, setShowFilters] = useState(false)
  const [dateRange, setDateRange] = useState('This year')
  const [barangay, setBarangay] = useState('')
  const [program, setProgram] = useState('')

  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'December 2026',
    barangay: '',
    program: '',
  })

  function handleApplyFilters() {
    setAppliedFilters({
      dateRange,
      barangay,
      program,
    })
    setShowFilters(false)
  }

  function handleResetFilters() {
    setDateRange('This year')
    setBarangay('')
    setProgram('')
    setAppliedFilters({
      dateRange: 'December 2026',
      barangay: '',
      program: '',
    })
    setShowFilters(false)
  }

  const filterSummary = [
    `Overview · ${appliedFilters.dateRange}`,
    appliedFilters.barangay || null,
    appliedFilters.program || null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <MobileLayout title="Analytics">
      <div className="p-4 flex flex-col gap-4">
        {/* Overview header + filter trigger */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-[13px] text-gray-600 truncate">{filterSummary}</p>
          <button
            type="button"
            onClick={() => setShowFilters(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3 py-1.5 text-xs font-semibold text-brand-dark hover:border-brand-bright shrink-0"
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>
        </div>

        {/* Export button — admin only, sits just above the stat cards */}
        <Can permission="reports.export">
          <Link href="/admin/reports">
            <Button variant="secondary" size="md" className="gap-2 w-full">
              <Download size={16} />
              Export Report
            </Button>
          </Link>
        </Can>
        {/* Totals */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Total Beneficiaries" value={totals.beneficiaries} icon={Users} color="text-brand-dark" />
          <StatCard label="Approved" value={totals.approved} icon={CheckCircle} color="text-green-600" />
          <StatCard label="Pending" value={totals.pending} icon={Clock} color="text-yellow-600" />
          <StatCard
            label="Total Assistance"
            value={`₱${totals.assistance_amount.toLocaleString()}`}
            icon={DollarSign}
            color="text-gold"
          />
        </div>

        {/* Chart 1: Beneficiaries per Barangay */}
        <BarChartCard
          title="Beneficiaries per Barangay"
          data={per_barangay}
          dataKey="count"
          nameKey="name"
          color="#9B1C23"
        />

        {/* Chart 2: Program Breakdown */}
        <PieChartCard
          title="Program Breakdown"
          data={per_program}
          nameKey="name"
          dataKey="count"
        />

        {/* Chart 3: Requirement Status */}
        <PieChartCard
          title="Requirement Status"
          data={requirement_status}
          nameKey="status"
          dataKey="count"
        />

        {/* Chart 4: Assistance Trend */}
        <LineChartCard
          title="Monthly Assistance Released (₱)"
          data={trend}
          dataKey="amount"
          nameKey="month"
        />

        {/* Repeat-claim attempts / Assistance log link */}
        <Link href="/admin/assistance">
          <Card className="p-4 flex items-center justify-between gap-2 hover:border-brand-bright transition-colors">
            <div>
              <p className="text-sm font-semibold text-ink">Repeat-claim attempts blocked</p>
              <p className="text-xs text-gray-500">2 this month</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand shrink-0">
              View logs
              <ArrowRight size={16} />
            </span>
          </Card>
        </Link>
      </div>

      {/* Filters bottom sheet (Figma 5.4) */}
      {showFilters && (
        <div
          className="fixed inset-0 z-40 bg-ink/50 flex items-end justify-center"
          onClick={() => setShowFilters(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-[20px] p-4 flex flex-col gap-3.5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto" />
            <h2 className="text-lg font-bold text-ink">Filters</h2>

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium text-gray-600">Date range</p>
              <div className="flex flex-wrap gap-2">
                {DATE_RANGES.map((range) => {
                  const active = dateRange === range
                  return (
                    <button
                      key={range}
                      type="button"
                      onClick={() => setDateRange(range)}
                      className={`h-9 px-3 rounded-full text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-brand text-white'
                          : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-bright'
                      }`}
                    >
                      {range}
                    </button>
                  )
                })}
              </div>
            </div>

            <Select
              label="Barangay"
              value={barangay}
              onChange={(e) => setBarangay(e.target.value)}
            >
              <option value="">All barangays</option>
              {barangays.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </Select>

            <Select
              label="Program"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
            >
              <option value="">All programs</option>
              {programs.map((p) => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </Select>

            <div className="pt-1 flex flex-col gap-1.5">
              <Button size="lg" onClick={handleApplyFilters}>
                Apply Filters
              </Button>
              <Button variant="ghost" size="sm" className="w-full" onClick={handleResetFilters}>
                Reset
              </Button>
            </div>
          </div>
        </div>
      )}
    </MobileLayout>
  )
}
