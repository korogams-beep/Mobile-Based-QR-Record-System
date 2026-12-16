import { useState } from 'react'
import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import BeneficiaryCard from '../../Components/BeneficiaryCard'
import Button from '../../Components/ui/Button'
import { beneficiaries, barangays } from '../../data/mock'
import { Search, UserPlus, Users } from 'lucide-react'

const statuses = ['all', 'pending', 'approved', 'rejected']

export default function BeneficiariesIndex() {
  const [search, setSearch]       = useState('')
  const [filter, setFilter]       = useState('all')
  const [barangay, setBarangay]   = useState('')

  const filtered = beneficiaries.filter((b) => {
    const matchSearch =
      b.full_name.toLowerCase().includes(search.toLowerCase()) ||
      b.barangay.toLowerCase().includes(search.toLowerCase())
    const matchFilter   = filter === 'all' || b.status === filter
    const matchBarangay = !barangay || b.barangay === barangay
    return matchSearch && matchFilter && matchBarangay
  })

  return (
    <MobileLayout title="Beneficiaries">
      <div className="py-4 flex flex-col gap-4">

        {/* Toolbar: search + register */}
        <div className="flex gap-3 items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search name or barangay…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#E6DEDA] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-700 hover:border-brand-500 min-h-[44px] transition-colors duration-150 text-ink placeholder:text-ink-3"
            />
          </div>
          <Link href="/beneficiaries/create" className="shrink-0">
            <button className="inline-flex items-center gap-1.5 bg-brand-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl min-h-[44px] hover:bg-brand-600 transition-colors duration-150">
              <UserPlus size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Register</span>
            </button>
          </Link>
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              aria-pressed={filter === s}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors min-h-[36px] ${
                filter === s
                  ? 'bg-brand-700 text-white'
                  : 'bg-white text-ink-2 border border-[#E6DEDA] hover:border-brand-500 hover:text-brand-700'
              }`}
            >
              {s}
            </button>
          ))}
          {/* Barangay filter */}
          <select
            value={barangay}
            onChange={(e) => setBarangay(e.target.value)}
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border border-[#E6DEDA] bg-white text-ink-2 hover:border-brand-500 min-h-[36px] focus:outline-none focus:ring-2 focus:ring-brand-700"
            aria-label="Filter by barangay"
          >
            <option value="">All barangays</option>
            {barangays.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <span className="ml-auto shrink-0 text-xs text-ink-2 self-center pr-1">
            {filtered.length} records
          </span>
        </div>

        {/* Card grid: 1 col phone, 2 col tablet, 3 col desktop */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Users size={40} className="text-ink-3" aria-hidden="true" />
            <p className="text-sm font-semibold text-ink-2">
              {search || filter !== 'all' ? 'No records match your search.' : 'No beneficiaries yet.'}
            </p>
            {!search && filter === 'all' && !barangay && (
              <Link href="/beneficiaries/create">
                <Button size="sm" className="gap-1 mt-1">
                  <UserPlus size={14} /> Register first
                </Button>
              </Link>
            )}
            {(search || filter !== 'all' || barangay) && (
              <button
                onClick={() => { setSearch(''); setFilter('all'); setBarangay('') }}
                className="text-xs text-brand-700 underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
            {filtered.map((b) => <BeneficiaryCard key={b.id} beneficiary={b} />)}
          </div>
        )}
      </div>
    </MobileLayout>
  )
}
