import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import StatusBadge from '../../Components/StatusBadge'
import DocumentTile from '../../Components/DocumentTile'
import QrCard from '../../Components/QrCard'
import { beneficiaries } from '../../data/mock'
import { Calendar, MapPin, Phone, Briefcase, QrCode, FileText, History } from 'lucide-react'

export default function BeneficiaryShow({ id }) {
  const beneficiary = beneficiaries.find((b) => b.id === Number(id)) ?? beneficiaries[0]
  const {
    full_name, birthdate, sex, barangay, contact_number,
    program, livelihood_type, status, qr_token, requirements, assistance_logs,
  } = beneficiary

  return (
    <MobileLayout title="Beneficiary Profile" showBack backHref="/beneficiaries">
      {/* Phone: stacked. Desktop: profile+QR left (1/3), docs+history right (2/3) */}
      <div className="py-4 grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* ── Left column ── */}
        <div className="lg:col-span-1 flex flex-col gap-4">

          <Card className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div
                className="w-12 h-12 rounded-full bg-brand-dark text-white flex items-center justify-center font-bold text-lg shrink-0"
                aria-hidden="true"
              >
                {full_name.charAt(0)}
              </div>
              <StatusBadge status={status} size="md" />
            </div>
            <h2 className="text-base font-bold text-brand-dark">{full_name}</h2>
            <dl className="mt-3 flex flex-col gap-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Calendar size={13} className="text-brand-bright shrink-0" aria-hidden="true" />
                <dd>{birthdate} · {sex}</dd>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={13} className="text-brand-bright shrink-0" aria-hidden="true" />
                <dd>{barangay}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={13} className="text-brand-bright shrink-0" aria-hidden="true" />
                <dd>{contact_number}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase size={13} className="text-brand-bright shrink-0" aria-hidden="true" />
                <dd>{program} · {livelihood_type}</dd>
              </div>
            </dl>
          </Card>

          {qr_token ? (
            <div className="lg:max-w-[240px]">
              <QrCard token={qr_token} name={full_name} />
            </div>
          ) : (
            <Card className="p-4 flex items-center gap-3">
              <QrCode size={18} className="text-gray-400 shrink-0" aria-hidden="true" />
              <p className="text-sm text-gray-500">QR code is generated once approved.</p>
            </Card>
          )}

          <Link href={`/beneficiaries/${beneficiary.id}/requirements`}>
            <Button variant="secondary" size="lg" className="gap-2 w-full">
              <FileText size={16} aria-hidden="true" />
              View / Upload Requirements
            </Button>
          </Link>
        </div>

        {/* ── Right column ── */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          <div>
            <p className="text-sm font-semibold text-brand-dark mb-2">Documents</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
              {requirements.map((doc) => (
                <DocumentTile key={doc.id} doc={doc} />
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-brand-dark mb-2 flex items-center gap-2">
              <History size={15} aria-hidden="true" />
              Assistance history
            </p>
            {assistance_logs.length === 0 ? (
              <Card className="p-5 text-sm text-gray-500 text-center">No assistance logged yet.</Card>
            ) : (
              <div className="flex flex-col gap-2">
                {assistance_logs.map((log) => (
                  <Card key={log.id} className="p-4 text-sm">
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-dark">{log.program}</p>
                        <p className="text-gray-500 mt-0.5">{log.type} · {log.date}</p>
                      </div>
                      <span className="font-bold text-brand-dark tabular-nums shrink-0">₱{log.amount.toLocaleString()}</span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </MobileLayout>
  )
}
