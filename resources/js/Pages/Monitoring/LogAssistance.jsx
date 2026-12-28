import { useForm } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import { Loader } from 'lucide-react'

export default function LogAssistance({ beneficiary }) {
  const today = new Date().toLocaleDateString('en-CA')

  const { data, setData, post, processing, errors } = useForm({
    beneficiary_id: beneficiary.id,
    date:           today,
    type:           '',
    amount:         '',
  })

  function set(field) {
    return (e) => setData(field, e.target.value)
  }

  function handleSubmit(e) {
    e.preventDefault()
    post('/assistance')
  }

  return (
    <MobileLayout
      title="Log Assistance"
      showBack
      backHref={beneficiary.qr_token ? `/lookup/${beneficiary.qr_token}` : '/scan'}
    >
      <div className="py-4 flex justify-center">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-xl bg-white rounded-2xl border border-brand-200 shadow-sm p-6 flex flex-col gap-4"
        >
          <p className="text-sm text-ink-2">
            Logging for <span className="font-semibold text-ink">{beneficiary.full_name}</span>.
          </p>

          {/* Program is fixed to the beneficiary's record — staff cannot change it (Fix 4) */}
          <p className="text-sm text-ink-2">
            Program: <span className="font-semibold text-ink">{beneficiary.program}</span>
          </p>

          <Input
            label="Date of Release"
            type="date"
            value={data.date}
            onChange={set('date')}
            max={today}
            error={errors.date}
          />

          <Select
            label="Type of Assistance"
            value={data.type}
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
            value={data.amount}
            onChange={set('amount')}
            min="0.01"
            step="0.01"
            error={errors.amount}
          />

          <div className="flex justify-end">
            <Button
              type="submit"
              size="lg"
              className="w-full md:w-auto md:px-10 gap-2"
              disabled={processing}
            >
              {processing && <Loader size={16} className="animate-spin" />}
              {processing ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </MobileLayout>
  )
}
