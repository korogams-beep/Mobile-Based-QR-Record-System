import { useState } from 'react'
import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { staffAccounts } from '../../data/mock'
import { Loader } from 'lucide-react'

export default function StaffForm({ id = null }) {
  const existing = id ? staffAccounts.find((s) => s.id === Number(id)) : null
  const isEdit = !!existing

  const [form, setForm] = useState({
    name:     existing?.name    ?? '',
    email:    existing?.email   ?? '',
    role:     existing?.role    ?? 'staff',
    password: '',
    status:   existing?.status  ?? 'active',
  })
  const [errors,  setErrors]  = useState({})
  const [saving,  setSaving]  = useState(false)
  const [toast,   setToast]   = useState(null)

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => { const n = { ...prev }; delete n[field]; return n })
  }

  function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = {}
    if (!form.name.trim())  nextErrors.name  = 'Full name is required.'
    if (!form.email.trim()) nextErrors.email = 'Email is required.'
    if (!isEdit && form.password.length < 8)
      nextErrors.password = 'Password must be at least 8 characters.'
    else if (isEdit && form.password && form.password.length < 8)
      nextErrors.password = 'New password must be at least 8 characters.'

    if (Object.keys(nextErrors).length > 0) { setErrors(nextErrors); return }

    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setToast({
        message: isEdit
          ? `${form.name}'s account updated.`
          : `Account created for ${form.name}.`,
        type: 'success',
      })
    }, 700)
  }

  return (
    <MobileLayout
      title={isEdit ? 'Edit Staff Account' : 'Add Staff Account'}
      showBack
      backHref="/admin/staff"
    >
      {/* Centered card — same pattern as Register and LogAssistance */}
      <div className="py-4 flex justify-center">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-xl bg-white rounded-2xl border border-rose-100 shadow-[0_1px_3px_0_rgb(0_0_0/0.06)] p-6 flex flex-col gap-4"
        >
          <Input
            label="Full Name"
            placeholder="Juan Dela Cruz"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            error={errors.name}
            autoComplete="name"
          />

          <Input
            label="Email address"
            type="email"
            placeholder="name@lgu.gov.ph"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
            autoComplete="email"
          />

          <Select
            label="Role"
            value={form.role}
            onChange={(e) => updateField('role', e.target.value)}
          >
            <option value="staff">Field Staff</option>
            <option value="admin">Administrator</option>
          </Select>

          {isEdit && (
            <Select
              label="Account status"
              value={form.status}
              onChange={(e) => updateField('status', e.target.value)}
            >
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </Select>
          )}

          <Input
            label={isEdit ? 'New password (leave blank to keep current)' : 'Temporary password'}
            type="password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            error={errors.password}
            autoComplete={isEdit ? 'new-password' : 'new-password'}
          />

          {!isEdit && (
            <p className="text-xs text-gray-500 -mt-2">
              Staff must change this password on first sign-in.
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/admin/staff" className="shrink-0">
              <Button type="button" variant="ghost" size="md" className="w-auto px-5">
                Cancel
              </Button>
            </Link>
            <Button type="submit" size="md" className="flex-1 md:flex-none md:px-10 gap-2" disabled={saving}>
              {saving && <Loader size={15} className="animate-spin" aria-hidden="true" />}
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Account'}
            </Button>
          </div>
        </form>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </MobileLayout>
  )
}
