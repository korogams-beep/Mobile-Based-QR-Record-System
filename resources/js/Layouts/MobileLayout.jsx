import { Link, router, usePage } from '@inertiajs/react'
import { Home, Users, ScanLine, ClipboardCheck, BarChart3, ChevronLeft, LogOut } from 'lucide-react'
import { useAuth, ROLE_LABELS } from '../lib/permissions'

const TABS = [
  { label: 'Home',      href: '/',               icon: Home,          permission: null },
  { label: 'People',    href: '/beneficiaries',  icon: Users,         permission: 'beneficiaries.view' },
  { label: 'Scan',      href: '/scan',           icon: ScanLine,      permission: 'monitoring.scan', center: true },
  { label: 'Review',    href: '/admin/reviews',  icon: ClipboardCheck, permission: 'reviews.manage' },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3,    permission: 'analytics.view' },
]

export default function MobileLayout({ children, title, showBack = false, backHref = '/' }) {
  const { url, props } = usePage()
  const { can, role } = useAuth()
  const flash = props.flash

  const visibleTabs = TABS.filter((t) => !t.permission || can(t.permission))

  const isActive = (href) => {
    if (href === '/') return url === '/'
    return url.startsWith(href)
  }

  function handleLogout() {
    router.post('/logout')
  }

  const roleBadgeClass = role === 'admin'
    ? 'bg-gold/20 text-yellow-100 border border-gold/50'
    : 'bg-brand-bright/20 text-rose-100 border border-brand-bright/40'

  return (
    <div className="min-h-screen bg-surface flex flex-col">

      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-brand-dark text-white">
        <div className="max-w-md mx-auto flex items-center gap-2 px-4 py-3 min-h-[56px]">

          {showBack && (
            <Link
              href={backHref}
              className="p-1 -ml-1 rounded-lg hover:bg-white/10 transition-colors shrink-0"
            >
              <ChevronLeft size={22} />
            </Link>
          )}

          <h1 className="flex-1 font-bold text-lg truncate">{title ?? 'Livelihood QR'}</h1>

          {/* Role badge */}
          {role && (
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${roleBadgeClass}`}>
              {ROLE_LABELS[role]}
            </span>
          )}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0"
            aria-label="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Flash message (Step 8) */}
      {flash?.error && (
        <div className="max-w-md mx-auto w-full px-4 pt-3">
          <div className="rounded-xl bg-brand-tint border border-rose-200 px-4 py-3 text-sm text-danger font-medium">
            {flash.error}
          </div>
        </div>
      )}
      {flash?.success && (
        <div className="max-w-md mx-auto w-full px-4 pt-3">
          <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800 font-medium">
            {flash.success}
          </div>
        </div>
      )}

      {/* Page content */}
      <main className="flex-1 max-w-md mx-auto w-full pb-28">
        {children}
      </main>

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200">
        <div className="max-w-md mx-auto flex items-end justify-around px-2 pt-2 pb-3">
          {visibleTabs.map(({ href, label, icon: Icon, center }) =>
            center ? (
              <Link key={href} href={href} className="flex flex-col items-center -mt-5">
                <span
                  className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                    isActive(href) ? 'bg-brand' : 'bg-brand-dark'
                  }`}
                >
                  <Icon size={26} color="white" />
                </span>
                <span className={`text-[10px] mt-1 font-medium ${isActive(href) ? 'text-brand' : 'text-gray-500'}`}>
                  {label}
                </span>
              </Link>
            ) : (
              <Link key={href} href={href} className="flex flex-col items-center gap-0.5 min-w-[48px]">
                <Icon size={22} className={isActive(href) ? 'text-brand' : 'text-gray-400'} />
                <span className={`text-[10px] font-medium ${isActive(href) ? 'text-brand' : 'text-gray-500'}`}>
                  {label}
                </span>
              </Link>
            ),
          )}
        </div>
      </nav>

    </div>
  )
}
