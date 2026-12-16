import { Link } from '@inertiajs/react'
import MobileLayout from '../Layouts/MobileLayout'
import StatCard from '../Components/StatCard'
import BeneficiaryCard from '../Components/BeneficiaryCard'
import Button from '../Components/ui/Button'
import Can from '../Components/Can'
import { beneficiaries, analytics } from '../data/mock'
import { useAuth } from '../lib/permissions'
import { Users, CheckCircle, Clock, DollarSign, UserPlus, QrCode, ClipboardCheck, UserCog, AlertTriangle } from 'lucide-react'
import Card from '../Components/ui/Card'

const DOC_TYPE_LABELS = {
  valid_id: 'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form: 'Application Form',
}

export default function Dashboard() {
  const recent = beneficiaries.slice(0, 4)
  const { totals } = analytics
  const { user } = useAuth()
  const pendingReview = beneficiaries.filter((b) =>
    b.requirements.some((r) => r.status === 'pending' || r.status === 'incomplete'),
  ).length

  // Documents needing attention: Incomplete or Rejected across all beneficiaries
  const needsAttention = beneficiaries.flatMap((b) =>
    b.requirements
      .filter((r) => r.status === 'incomplete' || r.status === 'rejected')
      .map((r) => ({ beneficiary: b, doc: r })),
  )

  return (
    <MobileLayout title="Livelihood QR">
      <div className="py-4 flex flex-col gap-6">

        {/* Greeting */}
        <div>
          <p className="text-gray-500 text-sm">Good day,</p>
          <h2 className="text-brand-dark text-xl font-bold">{user?.name ?? 'Welcome'}</h2>
        </div>

        {/* Stat cards — 2×2 phone/tablet, 4-col desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Total"      value={totals.beneficiaries}                                icon={Users}       color="text-brand-dark" />
          <StatCard label="Approved"   value={totals.approved}                                     icon={CheckCircle} color="text-green-600" />
          <StatCard label="Pending"    value={totals.pending}                                       icon={Clock}       color="text-yellow-600" />
          <StatCard label="Assistance" value={`₱${(totals.assistance_amount / 1000).toFixed(0)}k`} icon={DollarSign}  color="text-gold" />
        </div>

        {/* Needs attention — Field Staff alert */}
        {needsAttention.length > 0 && (
          <div>
            <h3 className="font-semibold text-brand-dark text-sm uppercase tracking-wide mb-2 flex items-center gap-2">
              <AlertTriangle size={15} className="text-amber-500" />
              Needs attention ({needsAttention.length})
            </h3>
            <div className="flex flex-col gap-2">
              {needsAttention.map(({ beneficiary: b, doc }) => (
                <Link key={doc.id} href={`/beneficiaries/${b.id}/requirements`}>
                  <Card className="p-3 flex items-start gap-3 hover:border-brand-bright transition-colors">
                    <div className="w-8 h-8 rounded-full bg-brand-dark text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {b.full_name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-brand-dark truncate">{b.full_name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {DOC_TYPE_LABELS[doc.type] ?? doc.type} ·{' '}
                        <span className={doc.status === 'rejected' ? 'text-danger font-semibold' : 'text-amber-700 font-semibold'}>
                          {doc.status === 'rejected' ? 'Rejected' : 'Incomplete'}
                        </span>
                      </p>
                      {doc.remarks && (
                        <p className="text-xs text-gray-400 mt-0.5 truncate">"{doc.remarks}"</p>
                      )}
                    </div>
                    <span className="text-xs text-brand shrink-0 font-medium self-center">Fix →</span>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Quick actions + recent: stacked phone, side-by-side desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: actions + admin notices */}
          <div className="lg:col-span-1 flex flex-col gap-3">
            <h3 className="font-semibold text-brand-dark text-sm uppercase tracking-wide">Quick actions</h3>

            <Link href="/beneficiaries/create">
              <Button size="lg" className="gap-2 w-full">
                <UserPlus size={18} /> Register Beneficiary
              </Button>
            </Link>
            <Link href="/scan">
              <Button size="lg" variant="secondary" className="gap-2 w-full">
                <QrCode size={18} /> Scan QR
              </Button>
            </Link>

            <Can permission="reviews.manage">
              <Link href="/admin/reviews">
                <div className="flex items-center gap-3 bg-brand-tint border border-rose-200 rounded-2xl px-4 py-3 hover:border-brand transition-colors">
                  <ClipboardCheck size={20} className="text-gold shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-brand-dark">Pending Review</p>
                    <p className="text-xs text-gray-500">
                      {pendingReview} beneficiar{pendingReview === 1 ? 'y' : 'ies'} awaiting review
                    </p>
                  </div>
                  <span className="text-lg font-bold text-gold">{pendingReview}</span>
                </div>
              </Link>
            </Can>

            <Can permission="staff.manage">
              <Link href="/admin/staff">
                <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-2xl px-4 py-3 hover:border-brand-bright transition-colors">
                  <UserCog size={20} className="text-brand shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-brand-dark">Staff Accounts</p>
                    <p className="text-xs text-gray-500">Manage Field Staff access</p>
                  </div>
                </div>
              </Link>
            </Can>
          </div>

          {/* Right: recent beneficiaries */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-brand-dark text-sm uppercase tracking-wide">Recent</h3>
              <Link href="/beneficiaries" className="text-sm text-brand font-medium">View all</Link>
            </div>
            {recent.length === 0 ? (
              <Card className="p-6 flex flex-col items-center gap-3 text-center">
                <Users size={32} className="text-gray-300" />
                <p className="text-sm text-gray-500">No beneficiaries yet.</p>
                <Link href="/beneficiaries/create">
                  <Button size="sm" className="gap-1"><UserPlus size={14} /> Register first</Button>
                </Link>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {recent.map((b) => <BeneficiaryCard key={b.id} beneficiary={b} />)}
              </div>
            )}
          </div>

        </div>
      </div>
    </MobileLayout>
  )
}
