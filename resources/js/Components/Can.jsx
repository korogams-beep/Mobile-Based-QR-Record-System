import { useAuth } from '../lib/permissions'

export default function Can({ permission, children, fallback = null }) {
  const { can } = useAuth()
  return can(permission) ? children : fallback
}
