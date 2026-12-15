import { usePage } from '@inertiajs/react'

export const ROLE_LABELS = {
  staff: 'Field Staff',
  admin: 'Administrator',
}

export const PERMISSIONS = {
  'beneficiaries.view':   ['staff', 'admin'],
  'beneficiaries.create': ['staff', 'admin'],
  'requirements.upload':  ['staff', 'admin'],
  'monitoring.scan':      ['staff', 'admin'],
  'assistance.log':       ['staff', 'admin'],
  'reviews.manage':       ['admin'],
  'analytics.view':       ['admin'],
  'reports.export':       ['admin'],
  'staff.manage':         ['admin'],
  'assistance.view':      ['admin'],
}

export function useAuth() {
  const { auth } = usePage().props
  const user = auth?.user ?? null
  const role = user?.role ?? null
  const can = (permission) => !!role && !!PERMISSIONS[permission]?.includes(role)
  return { user, role, can }
}
