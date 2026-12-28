import { useForm } from '@inertiajs/react'
import { Link } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Input from '../../Components/ui/Input'
import Select from '../../Components/ui/Select'
import Button from '../../Components/ui/Button'
import { Loader } from 'lucide-react'

export default function StaffForm({ staff = null }) {
  const isEdit = !!staff

  const { data, setData, post, put, processing, errors } = useForm({
    name:     staff?.name   ?? '',
    email:    staff?.email  ?? '',
    role:     staff?.role   ?? 'staff',
    status:   staff?.status ?? 'active',
    password: '',
  })

  function set(field) {
    return (e) => setData(field, e.target.value)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (isEdit) {
      put(`/admin/staff/${staff.id}`)
    } else {
      post('/admin/staff')
    }
  }

  return (
    <MobileLayout
      title={isEdit ? 'Edit Staff Account' : 'Add Staff Account'}
      showBack
      backHref="/admin/staff"
    >
      <div className="py-4 flex justify-center">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-xl bg-white rounded-2xl border border-brand-200 shadow-[0_1px_3px_0_rgb(0_0_0/0.06)] p-6 flex flex-col gap-4"
        >
          <Input
            label="Full Name"
            placeholder="Juan Dela Cruz"
            value={data.name}
            onChange={set('name')}
            error={errors.name}
            autoComplete="name"
          />

          <Input
            label="Email address"
            type="email"
            placeholder="name@lgu.gov.ph"
            value={data.email}
            onChange={set('email')}
            error={errors.email}
            autoComplete="email"
          />

          <Select
            label="Role"
            value={data.role}
            onChange={set('role')}
            error={errors.role}
          >
            <option value="staff">Field Staff</option>
            <option value="admin">Administrator</option>
          </Select>

          {isEdit && (
            <Select
              label="Account status"
              value={data.status}
              onChange={set('status')}
              error={errors.status}
            >
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
            </Select>
          )}

          <Input
            label={isEdit ? 'New password (leave blank to keep current)' : 'Temporary password'}
            type="password"
            placeholder="At least 8 characters"
            value={data.password}
            onChange={set('password')}
            error={errors.password}
            autoComplete="new-password"
          />

          {!isEdit && (
            <p className="text-xs text-ink-2 -mt-2">
              Staff must change this password on first sign-in.
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/admin/staff" className="shrink-0">
              <Button type="button" variant="ghost" size="md" className="w-auto px-5">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              size="md"
              className="flex-1 md:flex-none md:px-10 gap-2"
              disabled={processing}
            >
              {processing && <Loader size={15} className="animate-spin" aria-hidden="true" />}
              {processing ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Account'}
            </Button>
          </div>
        </form>
      </div>
    </MobileLayout>
  )
}
