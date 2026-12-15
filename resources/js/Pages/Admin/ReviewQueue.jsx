import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import StatusBadge from '../../Components/StatusBadge'
import { beneficiaries } from '../../data/mock'
import { ChevronRight, AlertCircle } from 'lucide-react'

export default function ReviewQueue() {
  // Show all with at least one pending or incomplete document
  const queue = beneficiaries.filter((b) =>
    b.requirements.some((r) => r.status === 'pending' || r.status === 'incomplete'),
  )

  return (
    <MobileLayout title="Review Queue">
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2 mb-1">
          <AlertCircle size={16} className="text-gold" />
          <p className="text-sm text-gray-600">
            {queue.length} beneficiar{queue.length === 1 ? 'y' : 'ies'} awaiting document review.
          </p>
        </div>

        {queue.length === 0 ? (
          <Card className="p-6 text-center text-sm text-gray-400">
            All documents reviewed. No pending items.
          </Card>
        ) : (
          queue.map((b) => {
            const pendingCount = b.requirements.filter((r) =>
              r.status === 'pending' || r.status === 'incomplete',
            ).length

            return (
              <Link key={b.id} href={`/admin/reviews/${b.id}`}>
                <Card className="p-4 flex items-center gap-3 active:bg-brand-tint transition-colors">
                  <div className="w-10 h-10 rounded-full bg-brand text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {b.full_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-brand-dark truncate">{b.full_name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{b.barangay} · {b.program}</p>
                    <p className="text-xs text-yellow-700 mt-0.5 font-medium">
                      {pendingCount} document{pendingCount > 1 ? 's' : ''} to review
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={b.status} />
                    <ChevronRight size={16} className="text-gray-400" />
                  </div>
                </Card>
              </Link>
            )
          })
        )}
      </div>
    </MobileLayout>
  )
}
