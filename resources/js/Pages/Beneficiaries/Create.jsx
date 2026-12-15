import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { barangays, programs } from '../../data/mock'

export default function BeneficiaryCreate() {
  const [form, setForm] = useState({
    full_name: '', birthdate: '', sex: '', barangay: '',
    contact_number: '', program: '', livelihood_type: '',
  })
  const [toast, setToast] = useState(null)

  function set(field) {
    return (e) => setForm({ ...form, [field]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    // Frontend phase: fake save
    setToast({ message: 'Beneficiary registered! Status: Pending.', type: 'success' })
    setForm({ full_name: '', birthdate: '', sex: '', barangay: '', contact_number: '', program: '', livelihood_type: '' })
  }

  return (
    <MobileLayout title="Register Beneficiary" showBack backHref="/beneficiaries">
      <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
        <Input
          label="Full Name"
          placeholder="Juan Dela Cruz"
          value={form.full_name}
          onChange={set('full_name')}
          required
          maxLength={120}
        />

        <Input
          label="Birthdate"
          type="date"
          value={form.birthdate}
          onChange={set('birthdate')}
          required
        />

        <Select label="Sex" value={form.sex} onChange={set('sex')} required>
          <option value="">Select…</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </Select>

        <Select label="Barangay" value={form.barangay} onChange={set('barangay')} required>
          <option value="">Select barangay…</option>
          {barangays.map((b) => <option key={b} value={b}>{b}</option>)}
        </Select>

        <Input
          label="Contact Number"
          type="tel"
          placeholder="09XXXXXXXXX"
          value={form.contact_number}
          onChange={set('contact_number')}
          required
          pattern="09\d{9}"
        />

        <Select label="Program" value={form.program} onChange={set('program')} required>
          <option value="">Select program…</option>
          {programs.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
        </Select>

        <Input
          label="Livelihood Type"
          placeholder="e.g. Sari-sari Store, Fishing…"
          value={form.livelihood_type}
          onChange={set('livelihood_type')}
          required
        />

        <Button type="submit" size="lg" className="mt-2">
          Submit Registration
        </Button>
      </form>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </MobileLayout>
  )
}
