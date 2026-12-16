import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import { staffAccounts } from '../../data/mock'
import { CheckCircle, ShieldAlert, ChevronRight, UserPlus, Users } from 'lucide-react'

const statusConfig = {
  active: {
    label: 'Active',
    icon: CheckCircle,
    className: 'bg-green-100 text-green-800',
  },
  disabled: {
    label: 'Disabled',
    icon: ShieldAlert,
    className: 'bg-brand-dark text-white',
  },
}

export default function StaffIndex() {
  const activeCount = staffAccounts.filter((s) => s.status === 'active').length

  return (
    <MobileLayout title="Staff Accounts" showBack backHref="/">
      <div className="py-4 flex flex-col gap-4">

        {/* Summary line */}
        <p className="text-sm text-gray-500">
          {staffAccounts.length} account{staffAccounts.length !== 1 ? 's' : ''} · {activeCount} active
        </p>

        {staffAccounts.length === 0 ? (
          <Card className="p-10 flex flex-col items-center gap-3 text-center">
            <Users size={28} className="text-gray-300" aria-hidden="true" />
            <p className="text-sm text-gray-500">No staff accounts yet.</p>
          </Card>
        ) : (
          <div className="flex flex-col gap-2">
            {staffAccounts.map((staff) => {
              const badge   = statusConfig[staff.status] ?? statusConfig.active
              const BadgeIcon = badge.icon
              const initial = staff.name.trim().charAt(0).toUpperCase()

              return (
                <Link
                  key={staff.id}
                  href={`/admin/staff/${staff.id}/edit`}
                  aria-label={`Edit ${staff.name}`}
                  className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1"
                >
                  <Card className="p-4 flex items-center gap-3 hover:border-brand-bright active:bg-brand-tint transition-colors duration-150">
                    <div
                      className="w-10 h-10 rounded-full bg-brand text-white font-bold text-sm flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      {initial}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-brand-dark truncate">{staff.name}</p>
                      <p className="text-xs text-gray-500 truncate">{staff.email}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold shrink-0 ${badge.className}`}>
                      <BadgeIcon size={12} aria-hidden="true" />
                      {badge.label}
                    </span>
                    <ChevronRight size={15} className="text-gray-400 shrink-0" aria-hidden="true" />
                  </Card>
                </Link>
              )
            })}
          </div>
        )}

        <div className="mt-2">
          <Link href="/admin/staff/create">
            <Button size="lg" className="gap-2">
              <UserPlus size={16} aria-hidden="true" /> Add Staff Account
            </Button>
          </Link>
        </div>
      </div>
    </MobileLayout>
  )
}
