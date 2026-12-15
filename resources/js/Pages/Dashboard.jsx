import { Link } from '@inertiajs/react'
import MobileLayout from '../Layouts/MobileLayout'
import StatCard from '../Components/StatCard'
import BeneficiaryCard from '../Components/BeneficiaryCard'
import Button from '../Components/ui/Button'
import Can from '../Components/Can'
import { beneficiaries, analytics } from '../data/mock'
import { useAuth } from '../lib/permissions'
import { Users, CheckCircle, Clock, DollarSign, UserPlus, QrCode, ClipboardCheck, UserCog } from 'lucide-react'

export default function Dashboard() {
  const recent = beneficiaries.slice(0, 3)
  const { totals } = analytics
  const { user } = useAuth()
  const pendingReview = beneficiaries.filter((b) =>
    b.requirements.some((r) => r.status === 'pending' || r.status === 'incomplete'),
  ).length

  return (
    <MobileLayout title="Livelihood QR">
      <div className="p-4 flex flex-col gap-5">
        {/* Greeting */}
        <div className="pt-1">
          <p className="text-gray-500 text-sm">Good day,</p>
          <h2 className="text-brand-dark text-xl font-bold">{user?.name ?? 'Welcome'}</h2>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Total" value={totals.beneficiaries} icon={Users} color="text-brand-dark" />
          <StatCard label="Approved" value={totals.approved} icon={CheckCircle} color="text-green-600" />
          <StatCard label="Pending" value={totals.pending} icon={Clock} color="text-yellow-600" />
          <StatCard
            label="Assistance"
            value={`₱${(totals.assistance_amount / 1000).toFixed(0)}k`}
            icon={DollarSign}
            color="text-gold"
          />
        </div>

        {/* Quick actions */}
        <div className="flex gap-3">
          <Link href="/beneficiaries/create" className="flex-1">
            <Button size="lg" className="gap-2">
              <UserPlus size={18} />
              Register
            </Button>
          </Link>
          <Link href="/scan" className="flex-1">
            <Button size="lg" variant="secondary" className="gap-2">
              <QrCode size={18} />
              Scan QR
            </Button>
          </Link>
        </div>

        {/* Admin-only: pending review card */}
        <Can permission="reviews.manage">
          <Link href="/admin/reviews">
            <div className="flex items-center gap-3 bg-brand-tint border border-rose-200 rounded-2xl px-4 py-3">
              <ClipboardCheck size={20} className="text-gold shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-brand-dark">Pending Review</p>
                <p className="text-xs text-gray-500">
                  {pendingReview} beneficiar{pendingReview === 1 ? 'y' : 'ies'} awaiting document review
                </p>
              </div>
              <span className="text-lg font-bold text-gold">{pendingReview}</span>
            </div>
          </Link>
        </Can>

        {/* Admin-only: manage staff link */}
        <Can permission="staff.manage">
          <Link href="/admin/staff">
            <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-2xl px-4 py-3 hover:border-brand-bright transition-colors">
              <UserCog size={20} className="text-brand shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-brand-dark">Staff Accounts</p>
                <p className="text-xs text-gray-500">Manage Field Staff access and accounts</p>
              </div>
              <span className="text-xs font-semibold text-brand">Manage staff</span>
            </div>
          </Link>
        </Can>

        {/* Recent beneficiaries */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-brand-dark">Recent</h3>
            <Link href="/beneficiaries" className="text-sm text-brand font-medium">View all</Link>
          </div>
          <div className="flex flex-col gap-2">
            {recent.map((b) => (
              <BeneficiaryCard key={b.id} beneficiary={b} />
            ))}
          </div>
        </div>
      </div>
    </MobileLayout>
  )
}
