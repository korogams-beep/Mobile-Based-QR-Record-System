import { Link } from '@inertiajs/react'
import { MapPin, Briefcase, ChevronRight } from 'lucide-react'
import Card from './ui/Card'
import StatusBadge from './StatusBadge'

export default function BeneficiaryCard({ beneficiary }) {
  const { id, full_name, barangay, program, status } = beneficiary
  return (
    <Link href={`/beneficiaries/${id}`}>
      <Card className="p-4 flex items-center gap-3 active:bg-brand-tint transition-colors">
        <div className="w-10 h-10 rounded-full bg-brand-dark text-white flex items-center justify-center font-bold text-sm shrink-0">
          {full_name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-brand-dark truncate">{full_name}</p>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
            <span className="flex items-center gap-1"><MapPin size={11} />{barangay}</span>
            <span className="flex items-center gap-1"><Briefcase size={11} />{program}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={status} />
          <ChevronRight size={16} className="text-gray-400" />
        </div>
      </Card>
    </Link>
  )
}
