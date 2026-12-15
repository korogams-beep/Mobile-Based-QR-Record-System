import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import StatCard from '../../Components/StatCard'
import BarChartCard from '../../Components/charts/BarChartCard'
import PieChartCard from '../../Components/charts/PieChartCard'
import LineChartCard from '../../Components/charts/LineChartCard'
import Button from '../../Components/ui/Button'
import Can from '../../Components/Can'
import { analytics } from '../../data/mock'
import { Users, CheckCircle, Clock, DollarSign, Download } from 'lucide-react'

export default function Analytics() {
  const { totals, per_barangay, per_program, requirement_status, trend } = analytics

  return (
    <MobileLayout title="Analytics">
      <div className="p-4 flex flex-col gap-4">

        {/* Export button — admin only, sits just above the stat cards */}
        <Can permission="reports.export">
          <Link href="/admin/reports">
            <Button variant="secondary" size="md" className="gap-2 w-full">
              <Download size={16} />
              Export Report
            </Button>
          </Link>
        </Can>
        {/* Totals */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Total Beneficiaries" value={totals.beneficiaries} icon={Users} color="text-brand-dark" />
          <StatCard label="Approved" value={totals.approved} icon={CheckCircle} color="text-green-600" />
          <StatCard label="Pending" value={totals.pending} icon={Clock} color="text-yellow-600" />
          <StatCard
            label="Total Assistance"
            value={`₱${totals.assistance_amount.toLocaleString()}`}
            icon={DollarSign}
            color="text-gold"
          />
        </div>

        {/* Chart 1: Beneficiaries per Barangay */}
        <BarChartCard
          title="Beneficiaries per Barangay"
          data={per_barangay}
          dataKey="count"
          nameKey="name"
          color="#9B1C23"
        />

        {/* Chart 2: Program Breakdown */}
        <PieChartCard
          title="Program Breakdown"
          data={per_program}
          nameKey="name"
          dataKey="count"
        />

        {/* Chart 3: Requirement Status */}
        <PieChartCard
          title="Requirement Status"
          data={requirement_status}
          nameKey="status"
          dataKey="count"
        />

        {/* Chart 4: Assistance Trend */}
        <LineChartCard
          title="Monthly Assistance Released (₱)"
          data={trend}
          dataKey="amount"
          nameKey="month"
        />
      </div>
    </MobileLayout>
  )
}
