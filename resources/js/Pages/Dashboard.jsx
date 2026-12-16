import { Link } from '@inertiajs/react'
import MobileLayout from '../Layouts/MobileLayout'
import StatCard from '../Components/StatCard'
import BeneficiaryCard from '../Components/BeneficiaryCard'
import Button from '../Components/ui/Button'
import Card from '../Components/ui/Card'
import Can from '../Components/Can'
import { beneficiaries, analytics } from '../data/mock'
import { useAuth } from '../lib/permissions'
import {
  Users, CheckCircle, Clock, DollarSign,
  UserPlus, QrCode, ClipboardCheck, UserCog, AlertTriangle,
} from 'lucide-react'

const DOC_TYPE_LABELS = {
  valid_id:           'Valid ID',
  barangay_clearance: 'Barangay Clearance',
  application_form:   'Application Form',
}

export default function Dashboard() {
  const recent = beneficiaries.slice(0, 4)
  const { totals } = analytics
  const { user } = useAuth()

  const pendingReview = beneficiaries.filter((b) =>
    b.requirements.some((r) => r.status === 'pending' || r.status === 'incomplete'),
  ).length

  const needsAttention = beneficiaries.flatMap((b) =>
    b.requirements
      .filter((r) => r.status === 'incomplete' || r.status === 'rejected')
      .map((r) => ({ beneficiary: b, doc: r })),
  )

  return (
    <MobileLayout title="Home">
      <div className="py-4 flex flex-col gap-6">

        {/* Greeting */}
        <div>
          <p className="text-sm text-ink-2">Good day,</p>
          <h2 className="text-xl font-bold text-ink">{user?.name ?? 'Welcome'}</h2>
        </div>

        {/* Stat cards — use semantic token names for icon/value color */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Beneficiaries"  value={totals.beneficiaries}                                icon={Users}       color="text-brand-700" />
          <StatCard label="Approved"       value={totals.approved}                                     icon={CheckCircle} color="text-success" />
          <StatCard label="Pending review" value={totals.pending}                                       icon={Clock}       color="text-warning" />
          <StatCard
            label="Total assistance"
            value={`₱${(totals.assistance_amount / 1000).toFixed(0)}k`}
            icon={DollarSign}
            color="text-brand-700"
          />
        </div>

        {/* Needs attention */}
        {needsAttention.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-ink mb-2 flex items-center gap-2">
              <AlertTriangle size={15} className="text-warning" aria-hidden="true" />
              Needs attention
              <span className="ml-auto text-xs font-normal text-ink-2">
                {needsAttention.length} document{needsAttention.length !== 1 ? 's' : ''}
              </span>
            </h3>
            <div className="flex flex-col gap-2">
              {needsAttention.map(({ beneficiary: b, doc }) => (
                <Link
                  key={doc.id}
                  href={`/beneficiaries/${b.id}/requirements`}
                  className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-1"
                >
                  <Card className="p-3 flex items-start gap-3 hover:border-brand-500 transition-colors duration-150">
                    <div
                      className="w-8 h-8 rounded-full bg-brand-700 text-white flex items-center justify-center font-bold text-xs shrink-0"
                      aria-hidden="true"
                    >
                      {b.full_name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{b.full_name}</p>
                      <p className="text-xs text-ink-2 mt-0.5">
                        {DOC_TYPE_LABELS[doc.type] ?? doc.type} ·{' '}
                        <span className={doc.status === 'rejected' ? 'text-danger font-semibold' : 'text-warning font-semibold'}>
                          {doc.status === 'rejected' ? 'Rejected' : 'Incomplete'}
                        </span>
                      </p>
                      {doc.remarks && (
                        <p className="text-xs text-ink-3 mt-0.5 truncate">"{doc.remarks}"</p>
                      )}
                    </div>
                    <span className="text-xs text-brand-700 shrink-0 font-medium self-center" aria-hidden="true">Fix →</span>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Quick actions + recent */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-1 flex flex-col gap-3">
            <p className="text-sm font-semibold text-ink">Quick actions</p>

            <Link href="/beneficiaries/create">
              <Button size="lg" className="gap-2 w-full">
                <UserPlus size={17} aria-hidden="true" /> Register Beneficiary
              </Button>
            </Link>
            <Link href="/scan">
              <Button size="lg" variant="secondary" className="gap-2 w-full">
                <QrCode size={17} aria-hidden="true" /> Scan QR Code
              </Button>
            </Link>

            <Can permission="reviews.manage">
              <Link href="/admin/reviews" className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 rounded-2xl">
                <div className="flex items-center gap-3 bg-brand-50 border border-brand-200 rounded-2xl px-4 py-3 hover:border-brand-500 transition-colors duration-150">
                  <ClipboardCheck size={18} className="text-brand-700 shrink-0" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink">Documents awaiting review</p>
                    <p className="text-xs text-ink-2">
                      {pendingReview} beneficiar{pendingReview === 1 ? 'y' : 'ies'} pending
                    </p>
                  </div>
                  <span className="text-lg font-bold text-brand-700 tabular-nums">{pendingReview}</span>
                </div>
              </Link>
            </Can>

            <Can permission="staff.manage">
              <Link href="/admin/staff" className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 rounded-2xl">
                <div className="flex items-center gap-3 bg-white border border-border rounded-2xl px-4 py-3 hover:border-brand-500 transition-colors duration-150">
                  <UserCog size={18} className="text-brand-700 shrink-0" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink">Staff accounts</p>
                    <p className="text-xs text-ink-2">Manage Field Staff access</p>
                  </div>
                </div>
              </Link>
            </Can>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">Recent</p>
              <Link href="/beneficiaries" className="text-sm text-brand-700 font-medium hover:text-brand-600 transition-colors duration-150">
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <Card className="p-8 flex flex-col items-center gap-3 text-center">
                <Users size={28} className="text-ink-3" aria-hidden="true" />
                <p className="text-sm text-ink-2">No beneficiaries registered yet.</p>
                <Link href="/beneficiaries/create">
                  <Button size="sm" className="gap-1 mt-1">
                    <UserPlus size={14} aria-hidden="true" /> Register first
                  </Button>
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
