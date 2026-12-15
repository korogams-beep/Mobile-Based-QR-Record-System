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
  // In frontend phase, find from mock. Backend will pass as props.
  const beneficiary = beneficiaries.find((b) => b.id === Number(id)) ?? beneficiaries[0]
  const { full_name, birthdate, sex, barangay, contact_number, program, livelihood_type, status, qr_token, requirements, assistance_logs } = beneficiary

  return (
    <MobileLayout title="Beneficiary Profile" showBack backHref="/beneficiaries">
      <div className="p-4 flex flex-col gap-4">
        {/* Profile card */}
        <Card className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="w-14 h-14 rounded-full bg-brand-dark text-white flex items-center justify-center font-bold text-xl shrink-0">
              {full_name.charAt(0)}
            </div>
            <StatusBadge status={status} size="md" />
          </div>
          <h2 className="text-brand-dark font-bold text-lg">{full_name}</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm text-gray-600">
            <span className="flex items-center gap-2"><Calendar size={14} className="text-brand-bright" />{birthdate} · {sex}</span>
            <span className="flex items-center gap-2"><MapPin size={14} className="text-brand-bright" />{barangay}</span>
            <span className="flex items-center gap-2"><Phone size={14} className="text-brand-bright" />{contact_number}</span>
            <span className="flex items-center gap-2"><Briefcase size={14} className="text-brand-bright" />{program} · {livelihood_type}</span>
          </div>
        </Card>

        {/* QR code */}
        {qr_token ? (
          <QrCard token={qr_token} name={full_name} />
        ) : (
          <Card className="p-4 flex items-center gap-3">
            <QrCode size={20} className="text-gray-400" />
            <p className="text-sm text-gray-500">QR code will be generated once approved.</p>
          </Card>
        )}

        {/* Upload requirements */}
        <Link href={`/beneficiaries/${beneficiary.id}/requirements`}>
          <Button variant="secondary" size="lg" className="gap-2">
            <FileText size={18} />
            View / Upload Requirements
          </Button>
        </Link>

        {/* Documents summary */}
        <div>
          <h3 className="font-semibold text-brand-dark mb-2">Documents</h3>
          <div className="flex flex-col gap-2">
            {requirements.map((doc) => (
              <DocumentTile key={doc.id} doc={doc} />
            ))}
          </div>
        </div>

        {/* Assistance history */}
        <div>
          <h3 className="font-semibold text-brand-dark mb-2 flex items-center gap-2">
            <History size={16} />
            Assistance History
          </h3>
          {assistance_logs.length === 0 ? (
            <Card className="p-4 text-sm text-gray-400 text-center">No assistance logged yet.</Card>
          ) : (
            <div className="flex flex-col gap-2">
              {assistance_logs.map((log) => (
                <Card key={log.id} className="p-4 text-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-brand-dark">{log.program}</p>
                      <p className="text-gray-500 mt-0.5">{log.type} · {log.date}</p>
                    </div>
                    <span className="font-bold text-brand-bright">₱{log.amount.toLocaleString()}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </MobileLayout>
  )
}
