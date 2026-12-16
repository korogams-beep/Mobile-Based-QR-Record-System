import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import StatusBadge from '../../Components/StatusBadge'
import { getScanResult } from '../../data/mock'
import { CheckCircle, AlertTriangle, Calendar, MapPin, Phone, Briefcase, History } from 'lucide-react'

const reasonLabels = {
  unverified_requirements: 'Documents have not been fully verified.',
  repeat_claim:            'This beneficiary has reached the maximum claims for this year.',
}

export default function Result({ token }) {
  const result = getScanResult(token)

  if (!result) {
    return (
      <MobileLayout title="Scan Result" showBack backHref="/scan">
        <div className="py-4 max-w-md mx-auto">
          <Card className="p-6 flex flex-col items-center gap-3">
            <AlertTriangle size={40} className="text-danger" aria-hidden="true" />
            <p className="font-bold text-ink text-lg">QR code not found</p>
            <p className="text-sm text-ink-2 text-center">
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

        {/* Eligibility banner — soft backgrounds, never raw crimson fill */}
        <div
          className={`p-5 rounded-2xl flex flex-col items-center gap-2 border ${
            eligible
              ? 'bg-success-bg border-success/20'
              : 'bg-danger-bg border-brand-200'
          }`}
          role="status"
          aria-label={eligible ? 'Eligible for assistance' : 'Not eligible — warning'}
        >
          {eligible ? (
            <>
              <CheckCircle size={44} className="text-success" aria-hidden="true" />
              <p className="text-success font-bold text-xl">Eligible</p>
              <p className="text-sm text-success text-center">This beneficiary may receive assistance.</p>
            </>
          ) : (
            <>
              <AlertTriangle size={44} className="text-danger" aria-hidden="true" />
              <p className="text-danger font-bold text-xl">Cannot receive assistance</p>
              <p className="text-sm text-danger text-center font-medium">{reasonLabels[reason]}</p>
              {reason === 'repeat_claim' && (
                <p className="text-sm text-danger text-center font-semibold mt-1 tabular-nums">
                  {claimsThisYear} of {maxClaimsPerYear} claim{maxClaimsPerYear !== 1 ? 's' : ''} used this year
                </p>
              )}
            </>
          )}
        </div>

        {/* Profile + history */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          <Card className="p-4">
            <h3 className="font-bold text-ink text-base mb-3">{full_name}</h3>
            <dl className="flex flex-col gap-1.5 text-sm text-ink-2">
              <div className="flex items-center gap-2">
                <Calendar size={13} className="text-brand-700 shrink-0" aria-hidden="true" />
                <dd>{birthdate} · {sex}</dd>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={13} className="text-brand-700 shrink-0" aria-hidden="true" />
                <dd>{barangay}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={13} className="text-brand-700 shrink-0" aria-hidden="true" />
                <dd>{contact_number}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase size={13} className="text-brand-700 shrink-0" aria-hidden="true" />
                <dd>{program} · {livelihood_type}</dd>
              </div>
            </dl>
            <div className="mt-3 flex items-center justify-between text-sm border-t border-border pt-3">
              <span className="text-ink-2">Claims this year:</span>
              <span className={`font-bold tabular-nums ${claimsThisYear > 0 ? 'text-danger' : 'text-success'}`}>
                {claimsThisYear}
              </span>
            </div>
          </Card>

          <div className="flex flex-col gap-2">
            <h3 className="font-semibold text-ink flex items-center gap-2 text-sm">
              <History size={15} aria-hidden="true" /> Assistance history
            </h3>
            {assistance_logs.length === 0 ? (
              <Card className="p-4 text-sm text-ink-2 text-center">No assistance logged yet.</Card>
            ) : (
              assistance_logs.map((log) => (
                <Card key={log.id} className="p-3 text-sm">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <p className="font-semibold text-ink">{log.program}</p>
                      <p className="text-ink-2 mt-0.5">{log.type} · {log.date}</p>
                    </div>
                    <span className="font-bold text-ink tabular-nums shrink-0">₱{log.amount.toLocaleString()}</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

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
