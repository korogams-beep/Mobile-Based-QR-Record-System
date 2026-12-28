import { useForm } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import { Loader } from 'lucide-react'

export default function BeneficiaryCreate({ barangays = [], programs = [] }) {
  const { data, setData, post, processing, errors } = useForm({
    full_name:       '',
    birthdate:       '',
    sex:             '',
    barangay:        '',
    contact_number:  '',
    program:         '',
    livelihood_type: '',
  })

  function set(field) {
    return (e) => setData(field, e.target.value)
  }

  function handleSubmit(e) {
    e.preventDefault()
    post('/beneficiaries')
  }

  return (
    <MobileLayout title="Register Beneficiary" showBack backHref="/beneficiaries">
      <div className="py-4 flex justify-center">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-2xl bg-white rounded-2xl border border-brand-200 shadow-sm p-6 flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div className="md:col-span-2">
              <Input
                label="Full Name"
                placeholder="Juan Dela Cruz"
                value={data.full_name}
                onChange={set('full_name')}
                error={errors.full_name}
                maxLength={120}
              />
            </div>

            <Input
              label="Birthdate"
              type="date"
              value={data.birthdate}
              onChange={set('birthdate')}
              error={errors.birthdate}
              max={new Date().toLocaleDateString('en-CA')}
            />

            <Select
              label="Sex"
              value={data.sex}
              onChange={set('sex')}
              error={errors.sex}
            >
              <option value="">Select…</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </Select>

            <Select
              label="Barangay"
              value={data.barangay}
              onChange={set('barangay')}
              error={errors.barangay}
            >
              <option value="">Select barangay…</option>
              {barangays.map((b) => <option key={b} value={b}>{b}</option>)}
            </Select>

            <Input
              label="Contact Number"
              type="tel"
              placeholder="09XXXXXXXXX"
              value={data.contact_number}
              onChange={set('contact_number')}
              error={errors.contact_number}
            />

            <Select
              label="Program"
              value={data.program}
              onChange={set('program')}
              error={errors.program}
            >
              <option value="">Select program…</option>
              {programs.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
            </Select>

            <div className="md:col-span-2">
              <Input
                label="Livelihood Type"
                placeholder="e.g. Sari-sari Store, Fishing…"
                value={data.livelihood_type}
                onChange={set('livelihood_type')}
                error={errors.livelihood_type}
              />
            </div>
          </div>

          <div className="flex justify-end mt-2">
            <Button
              type="submit"
              size="lg"
              className="w-full md:w-auto md:px-10 gap-2"
              disabled={processing}
            >
              {processing && <Loader size={16} className="animate-spin" aria-hidden="true" />}
              {processing ? 'Saving…' : 'Submit Registration'}
            </Button>
          </div>
        </form>
      </div>
    </MobileLayout>
  )
}
