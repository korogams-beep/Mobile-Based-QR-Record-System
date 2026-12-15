import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { beneficiaries, programs } from '../../data/mock'

export default function LogAssistance({ id }) {
  const beneficiary = beneficiaries.find((b) => b.id === Number(id)) ?? beneficiaries[0]
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    program: beneficiary.program,
    date: today,
    type: '',
    amount: '',
  })
  const [toast, setToast] = useState(null)

  function set(field) {
    return (e) => setForm({ ...form, [field]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.type || !form.amount || Number(form.amount) <= 0) {
      setToast({ message: 'Please fill in all fields with valid values.', type: 'error' })
      return
    }
    setToast({ message: 'Assistance logged successfully!', type: 'success' })
    setForm({ ...form, type: '', amount: '' })
  }

  return (
    <MobileLayout
      title="Log Assistance"
      showBack
      backHref={`/lookup/${beneficiary.qr_token}`}
    >
      <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
        <p className="text-sm text-gray-500">
          Logging for <span className="font-semibold text-brand-dark">{beneficiary.full_name}</span>.
        </p>

        <Select label="Program" value={form.program} onChange={set('program')} required>
          {programs.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
        </Select>

        <Input
          label="Date of Release"
          type="date"
          value={form.date}
          onChange={set('date')}
          max={today}
          required
        />

        <Select label="Type of Assistance" value={form.type} onChange={set('type')} required>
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
          min="1"
          step="0.01"
          required
        />

        <Button type="submit" size="lg">
          Save
        </Button>
      </form>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </MobileLayout>
  )
}
