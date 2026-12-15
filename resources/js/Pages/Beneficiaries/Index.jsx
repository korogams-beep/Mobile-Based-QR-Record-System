import { useState } from 'react'
import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import BeneficiaryCard from '../../Components/BeneficiaryCard'
import { beneficiaries } from '../../data/mock'
import { Search, UserPlus } from 'lucide-react'

const statuses = ['all', 'pending', 'approved', 'rejected']

export default function BeneficiariesIndex() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filtered = beneficiaries.filter((b) => {
    const matchSearch = b.full_name.toLowerCase().includes(search.toLowerCase()) ||
      b.barangay.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || b.status === filter
    return matchSearch && matchFilter
  })

  return (
    <MobileLayout title="Beneficiaries">
      <div className="p-4 flex flex-col gap-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            placeholder="Search name or barangay…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand hover:border-brand-bright min-h-[44px] transition-colors"
          />
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors min-h-[36px] ${
                filter === s
                  ? 'bg-brand text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-brand hover:text-brand'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Count + Register */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">{filtered.length} records</span>
          <Link
            href="/beneficiaries/create"
            className="flex items-center gap-1 text-sm text-brand font-semibold"
          >
            <UserPlus size={15} />
            Register
          </Link>
        </div>

        {/* List */}
        <div className="flex flex-col gap-2">
          {filtered.length === 0 ? (
            <p className="text-center text-gray-400 py-10 text-sm">No records found.</p>
          ) : (
            filtered.map((b) => <BeneficiaryCard key={b.id} beneficiary={b} />)
          )}
        </div>
      </div>
    </MobileLayout>
  )
}
