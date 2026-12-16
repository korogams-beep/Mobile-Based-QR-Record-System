import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { beneficiaries, programs } from '../../data/mock'
import { Loader } from 'lucide-react'

function validate(form, today) {
  const errors = {}
  if (!form.type) errors.type = 'Select a type of assistance.'
  if (!form.date) errors.date = 'Date is required.'
  else if (form.date > today) errors.date = 'Date cannot be in the future.'
  if (!form.amount) errors.amount = 'Amount is required.'
  else if (Number(form.amount) <= 0) errors.amount = 'Amount must be greater than 0.'
  return errors
}

export default function LogAssistance({ id }) {
  const beneficiary = beneficiaries.find((b) => b.id === Number(id)) ?? beneficiaries[0]
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm]     = useState({ program: beneficiary.program, date: today, type: '', amount: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast]   = useState(null)

  function set(field) {
    return (e) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
      setErrors((prev) => { const n = { ...prev }; delete n[field]; return n })
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    const fieldErrors = validate(form, today)
    if (Object.keys(fieldErrors).length > 0) { setErrors(fieldErrors); return }
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setToast({ message: 'Assistance logged successfully!', type: 'success' })
      setForm((prev) => ({ ...prev, type: '', amount: '' }))
      setErrors({})
    }, 700)
  }

  return (
    <MobileLayout title="Log Assistance" showBack backHref={beneficiary.qr_token ? `/lookup/${beneficiary.qr_token}` : '/scan'}>
      <div className="py-4 flex justify-center">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-xl bg-white rounded-2xl border border-rose-100 shadow-sm p-6 flex flex-col gap-4"
        >
          <p className="text-sm text-gray-500">
            Logging for <span className="font-semibold text-brand-dark">{beneficiary.full_name}</span>.
          </p>

          <Select label="Program" value={form.program} onChange={set('program')}>
            {programs.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
          </Select>

          <Input
            label="Date of Release"
            type="date"
            value={form.date}
            onChange={set('date')}
            max={today}
            error={errors.date}
          />

          <Select
            label="Type of Assistance"
            value={form.type}
            onChange={set('type')}
            error={errors.type}
          >
            <option value="">Select type…</option>
            <option value="Cash">Cash</option>
            <option value="Livelihood Kit">Livelihood Kit</option>
            <option value="Training">Training</option>
            <option value="In-Kind">In-Kind</option>
          </Select>

          <Input
            label="Amount (₱)"
            type="number"
            placeholder="0.00"
            value={form.amount}
            onChange={set('amount')}
            min="0.01"
            step="0.01"
            error={errors.amount}
          />

          <div className="flex justify-end">
            <Button type="submit" size="lg" className="w-full md:w-auto md:px-10 gap-2" disabled={saving}>
              {saving && <Loader size={16} className="animate-spin" />}
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </MobileLayout>
  )
}
