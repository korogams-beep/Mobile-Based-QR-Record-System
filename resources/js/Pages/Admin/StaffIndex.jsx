import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import { staffAccounts } from '../../data/mock'
import { CheckCircle, ShieldAlert, ChevronRight } from 'lucide-react'

const statusBadges = {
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
      <div className="p-4 flex flex-col gap-4">
        <p className="text-sm text-gray-500">
          {staffAccounts.length} accounts · {activeCount} active
        </p>

        <div className="flex flex-col gap-2">
          {staffAccounts.map((staff) => {
            const badge = statusBadges[staff.status] ?? statusBadges.active
            const BadgeIcon = badge.icon
            const initial = staff.name.trim().charAt(0).toUpperCase()

            return (
              <Link key={staff.id} href={`/admin/staff/${staff.id}/edit`}>
                <Card className="p-4 flex items-center gap-3 hover:border-brand-bright transition-colors active:bg-brand-tint/30">
                  <div className="w-10 h-10 rounded-full bg-brand text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-semibold text-brand-dark truncate">{staff.name}</p>
                    <p className="text-xs text-gray-500 truncate">{staff.email}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold shrink-0 ${badge.className}`}>
                    <BadgeIcon size={14} />
                    {badge.label}
                  </span>
                  <ChevronRight size={16} className="text-gray-400 shrink-0" />
                </Card>
              </Link>
            )
          })}
        </div>

        <Link href="/admin/staff/create">
          <Button size="lg">Add Staff Account</Button>
        </Link>
      </div>
    </MobileLayout>
  )
}
