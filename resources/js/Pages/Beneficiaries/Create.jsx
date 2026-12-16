import { useState } from 'react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { barangays, programs } from '../../data/mock'
import { Loader } from 'lucide-react'

const PH_MOBILE = /^09\d{9}$/

function validate(form) {
  const errors = {}
  if (!form.full_name.trim()) errors.full_name = 'Full name is required.'
  else if (form.full_name.trim().length < 2) errors.full_name = 'Enter at least 2 characters.'

  if (!form.birthdate) errors.birthdate = 'Birthdate is required.'
  else if (new Date(form.birthdate) >= new Date()) errors.birthdate = 'Birthdate must be in the past.'

  if (!form.sex) errors.sex = 'Sex is required.'
  if (!form.barangay) errors.barangay = 'Barangay is required.'

  if (!form.contact_number) errors.contact_number = 'Contact number is required.'
  else if (!PH_MOBILE.test(form.contact_number))
    errors.contact_number = 'Enter a valid PH mobile number (09XXXXXXXXX).'

  if (!form.program) errors.program = 'Program is required.'
  if (!form.livelihood_type.trim()) errors.livelihood_type = 'Livelihood type is required.'

  return errors
}

const EMPTY = { full_name: '', birthdate: '', sex: '', barangay: '', contact_number: '', program: '', livelihood_type: '' }

export default function BeneficiaryCreate() {
  const [form, setForm]       = useState(EMPTY)
  const [errors, setErrors]   = useState({})
  const [saving, setSaving]   = useState(false)
  const [toast, setToast]     = useState(null)
  const [touched, setTouched] = useState({})

  function set(field) {
    return (e) => {
      const val = e.target.value
      setForm((prev) => ({ ...prev, [field]: val }))
      // Clear error for this field on change once touched
      if (touched[field]) {
        setErrors((prev) => {
          const next = { ...prev }
          delete next[field]
          return next
        })
      }
    }
  }

  function blur(field) {
    return () => {
      setTouched((prev) => ({ ...prev, [field]: true }))
      const fieldErrors = validate(form)
      if (fieldErrors[field]) {
        setErrors((prev) => ({ ...prev, [field]: fieldErrors[field] }))
      }
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    // Mark all fields touched so all errors show
    const allTouched = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true]))
    setTouched(allTouched)
    const fieldErrors = validate(form)
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors)
      return
    }
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setToast({ message: 'Beneficiary registered! Status: Pending.', type: 'success' })
      setForm(EMPTY)
      setErrors({})
      setTouched({})
    }, 800)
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
                value={form.full_name}
                onChange={set('full_name')}
                onBlur={blur('full_name')}
                error={errors.full_name}
                maxLength={120}
              />
            </div>

            <Input
              label="Birthdate"
              type="date"
              value={form.birthdate}
              onChange={set('birthdate')}
              onBlur={blur('birthdate')}
              error={errors.birthdate}
              max={new Date().toISOString().split('T')[0]}
            />

            <Select
              label="Sex"
              value={form.sex}
              onChange={set('sex')}
              onBlur={blur('sex')}
              error={errors.sex}
            >
              <option value="">Select…</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </Select>

            <Select
              label="Barangay"
              value={form.barangay}
              onChange={set('barangay')}
              onBlur={blur('barangay')}
              error={errors.barangay}
            >
              <option value="">Select barangay…</option>
              {barangays.map((b) => <option key={b} value={b}>{b}</option>)}
            </Select>

            <Input
              label="Contact Number"
              type="tel"
              placeholder="09XXXXXXXXX"
              value={form.contact_number}
              onChange={set('contact_number')}
              onBlur={blur('contact_number')}
              error={errors.contact_number}
            />

            <Select
              label="Program"
              value={form.program}
              onChange={set('program')}
              onBlur={blur('program')}
              error={errors.program}
            >
              <option value="">Select program…</option>
              {programs.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
            </Select>

            <div className="md:col-span-2">
              <Input
                label="Livelihood Type"
                placeholder="e.g. Sari-sari Store, Fishing…"
                value={form.livelihood_type}
                onChange={set('livelihood_type')}
                onBlur={blur('livelihood_type')}
                error={errors.livelihood_type}
              />
            </div>
          </div>

          <div className="flex justify-end mt-2">
            <Button
              type="submit"
              size="lg"
              className="w-full md:w-auto md:px-10 gap-2"
              disabled={saving}
            >
              {saving && <Loader size={16} className="animate-spin" />}
              {saving ? 'Saving…' : 'Submit Registration'}
            </Button>
          </div>
        </form>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </MobileLayout>
  )
}
