import { useState } from 'react'
import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import Toast from '../../Components/ui/Toast'
import { staffAccounts } from '../../data/mock'

export default function StaffForm({ id = null }) {
  const existing = id ? staffAccounts.find((s) => s.id === Number(id)) : null
  const isEdit = !!existing

  const [form, setForm] = useState({
    name: existing?.name ?? '',
    email: existing?.email ?? '',
    role: existing?.role ?? 'staff',
    password: '',
    status: existing?.status ?? 'active',
  })
  const [errors, setErrors] = useState({})
  const [toast, setToast] = useState(null)

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = {}

    if (!form.name.trim()) nextErrors.name = 'Full name is required.'
    if (!form.email.trim()) nextErrors.email = 'Email is required.'
    if (!isEdit && form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    } else if (isEdit && form.password && form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setToast({
      message: isEdit
        ? `Updated ${form.name} (demo UI only).`
        : `Created account for ${form.name} (demo UI only).`,
      type: 'success',
    })
  }

  return (
    <MobileLayout
      title={isEdit ? 'Edit Staff Account' : 'Add Staff Account'}
      showBack
      backHref="/admin/staff"
    >
      <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-3">
        <Input
          label="Full Name"
          placeholder="Juan Dela Cruz"
          value={form.name}
          onChange={(e) => updateField('name', e.target.value)}
          error={errors.name}
        />

        <Input
          label="Email"
          type="email"
          placeholder="name@example.com"
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
          error={errors.email}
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
            label="Account Status"
            value={form.status}
            onChange={(e) => updateField('status', e.target.value)}
          >
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </Select>
        )}

        <Input
          label={isEdit ? 'Reset Password (optional)' : 'Temporary Password'}
          type="password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={(e) => updateField('password', e.target.value)}
          error={errors.password}
        />

        <p className="text-xs text-gray-500">
          Staff must change this password at first sign-in.
        </p>

        <div className="pt-1 flex flex-col gap-2">
          <Button type="submit" size="lg">
            {isEdit ? 'Save Changes' : 'Create Account'}
          </Button>
          <Link href="/admin/staff">
            <Button type="button" variant="ghost" size="sm" className="w-full">
              Cancel
            </Button>
          </Link>
        </div>
      </form>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </MobileLayout>
  )
}
