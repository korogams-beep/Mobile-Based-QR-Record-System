import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import StatusBadge from '../../Components/StatusBadge'
import { getScanResult } from '../../data/mock'
import { CheckCircle, XOctagon, Calendar, MapPin, Phone, Briefcase, History } from 'lucide-react'

const reasonLabels = {
  unverified_requirements: 'Documents have not been fully verified.',
  repeat_claim: 'This beneficiary has already reached the maximum claims for this year.',
}

export default function Result({ token }) {
  const result = getScanResult(token)

  if (!result) {
    return (
      <MobileLayout title="Scan Result" showBack backHref="/scan">
        <div className="py-4 max-w-md mx-auto">
          <Card className="p-6 flex flex-col items-center gap-3">
            <XOctagon size={48} className="text-danger" />
            <p className="font-bold text-brand-dark text-lg">Not Found</p>
            <p className="text-sm text-gray-500 text-center">
              No beneficiary matches this QR token. It may be invalid or expired.
            </p>
            <Link href="/scan"><Button variant="secondary" size="md">Scan Again</Button></Link>
          </Card>
        </div>
      </MobileLayout>
    )
  }

  const { beneficiary, eligibility } = result
  const { eligible, reason, claimsThisYear, maxClaimsPerYear } = eligibility
  const { full_name, birthdate, sex, barangay, contact_number, program, livelihood_type, assistance_logs } = beneficiary

  return (
    <MobileLayout title="Scan Result" showBack backHref="/scan">
      <div className="py-4 flex flex-col gap-4">

        {/* Eligibility banner — full width, prominent */}
        <div className={`p-5 rounded-2xl flex flex-col items-center gap-2 shadow-sm ${
          eligible ? 'bg-green-50 border border-green-200' : 'bg-danger border border-danger'
        }`}>
          {eligible ? (
            <>
              <CheckCircle size={48} className="text-green-600" />
              <p className="text-green-700 font-bold text-xl">Eligible</p>
              <p className="text-sm text-green-700 text-center">This beneficiary may receive assistance.</p>
            </>
          ) : (
            <>
              <XOctagon size={48} className="text-white" />
              <p className="text-white font-bold text-xl">Warning</p>
              <p className="text-sm text-white text-center font-medium">{reasonLabels[reason]}</p>
              {reason === 'repeat_claim' && (
                <p className="text-sm text-white/90 text-center font-semibold mt-1">
                  {claimsThisYear} of {maxClaimsPerYear} claim{maxClaimsPerYear !== 1 ? 's' : ''} used this year
                </p>
              )}
            </>
          )}
        </div>

        {/* Profile + history: stacked phone, side-by-side desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Profile */}
          <Card className="p-4">
            <h3 className="font-bold text-brand-dark text-base mb-3">{full_name}</h3>
            <div className="flex flex-col gap-1.5 text-sm text-gray-600">
              <span className="flex items-center gap-2"><Calendar size={13} className="text-brand-bright" />{birthdate} · {sex}</span>
              <span className="flex items-center gap-2"><MapPin    size={13} className="text-brand-bright" />{barangay}</span>
              <span className="flex items-center gap-2"><Phone     size={13} className="text-brand-bright" />{contact_number}</span>
              <span className="flex items-center gap-2"><Briefcase size={13} className="text-brand-bright" />{program} · {livelihood_type}</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-gray-500">Claims this year:</span>
              <span className={`font-bold ${claimsThisYear > 0 ? 'text-danger' : 'text-green-600'}`}>
                {claimsThisYear}
              </span>
            </div>
          </Card>

          {/* Assistance history */}
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold text-brand-dark flex items-center gap-2 text-sm">
              <History size={15} /> Assistance History
            </h3>
            {assistance_logs.length === 0 ? (
              <Card className="p-3 text-sm text-gray-400 text-center">No assistance logged yet.</Card>
            ) : (
              assistance_logs.map((log) => (
                <Card key={log.id} className="p-3 text-sm">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-semibold text-brand-dark">{log.program}</p>
                      <p className="text-gray-500">{log.type} · {log.date}</p>
                    </div>
                    <span className="font-bold text-brand-bright">₱{log.amount.toLocaleString()}</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Actions */}
        {eligible && (
          <Link href={`/beneficiaries/${beneficiary.id}/assistance/create`}>
            <Button size="lg">Log Assistance Release</Button>
          </Link>
        )}
        <Link href="/scan" className="block text-center">
          <Button variant="ghost" size="md">Scan Another</Button>
        </Link>

      </div>
    </MobileLayout>
  )
}
