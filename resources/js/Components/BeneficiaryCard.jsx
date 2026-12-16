import { Link } from '@inertiajs/react'
import { MapPin, Briefcase, ChevronRight } from 'lucide-react'
import Card from './ui/Card'
import StatusBadge from './StatusBadge'

export default function BeneficiaryCard({ beneficiary }) {
  const { id, full_name, barangay, program, status } = beneficiary

  return (
    <Link
      href={`/beneficiaries/${id}`}
      aria-label={`${full_name}, ${status}`}
      className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1"
    >
      <Card className="p-4 flex items-center gap-3 hover:border-brand-bright active:bg-brand-tint transition-colors duration-150">
        {/* Avatar */}
        <div
          className="w-10 h-10 rounded-full bg-brand-dark text-white flex items-center justify-center font-bold text-sm shrink-0"
          aria-hidden="true"
        >
          {full_name.charAt(0)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-brand-dark truncate">{full_name}</p>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <MapPin size={10} aria-hidden="true" />
              {barangay}
            </span>
            <span className="flex items-center gap-1">
              <Briefcase size={10} aria-hidden="true" />
              {program}
            </span>
          </div>
        </div>

        {/* Status + chevron */}
        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={status} />
          <ChevronRight size={15} className="text-gray-400" aria-hidden="true" />
        </div>
      </Card>
    </Link>
  )
}
