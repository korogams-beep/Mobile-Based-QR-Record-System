import { Link, router, usePage } from '@inertiajs/react'
import {
  Home, Users, ScanLine, ClipboardCheck, BarChart3,
  ChevronLeft, LogOut, Menu, X, QrCode,
  ClipboardList, UserCog,
} from 'lucide-react'
import { useAuth, ROLE_LABELS } from '../lib/permissions'
import { useState } from 'react'

// All possible nav items. Sidebar shows all; bottom bar shows first 5 that fit.
const NAV_ITEMS = [
  { label: 'Home',           href: '/',                       icon: Home,          permission: null },
  { label: 'People',         href: '/beneficiaries',          icon: Users,         permission: 'beneficiaries.view' },
  { label: 'Scan',           href: '/scan',                   icon: ScanLine,      permission: 'monitoring.scan', center: true },
  { label: 'Review',         href: '/admin/reviews',          icon: ClipboardCheck,permission: 'reviews.manage' },
  { label: 'Analytics',      href: '/admin/analytics',        icon: BarChart3,     permission: 'analytics.view' },
  { label: 'Assistance Log', href: '/admin/assistance',       icon: ClipboardList, permission: 'analytics.view' },
  { label: 'Staff Accounts', href: '/admin/staff',            icon: UserCog,       permission: 'staff.manage' },
]

// Bottom bar only shows the first 5 visible items (keeps it uncluttered on phones)
const BOTTOM_BAR_MAX = 5

export default function MobileLayout({ children, title, showBack = false, backHref = '/' }) {
  const { url, props } = usePage()
  const { can, role } = useAuth()
  const flash = props.flash
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const visibleNav = NAV_ITEMS.filter((t) => !t.permission || can(t.permission))
  const bottomTabs = visibleNav.slice(0, BOTTOM_BAR_MAX)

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

  // ── Sidebar nav item (desktop) ──────────────────────────────────────────────
  function SidebarItem({ href, label, icon: Icon }) {
    const active = isActive(href)
    return (
      <Link
        href={href}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
          active
            ? 'bg-brand text-white'
            : 'text-white/70 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Icon size={18} className="shrink-0" aria-hidden="true" />
        {label}
      </Link>
    )
  }

  return (
    <div className="min-h-screen bg-surface flex">

      {/* ── Desktop sidebar (lg+) ──────────────────────────────────────────── */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 bg-brand-dark z-40">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
            <QrCode size={18} color="white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Livelihood QR</p>
            <p className="text-white/50 text-[10px]">Record Management</p>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
          {visibleNav.map((item) => (
            <SidebarItem key={item.href} {...item} />
          ))}
        </nav>

        {/* Role badge + logout at bottom */}
        <div className="px-4 py-4 border-t border-white/10 flex flex-col gap-3">
          {role && (
            <div className="flex items-center gap-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roleBadgeClass}`}>
                {ROLE_LABELS[role]}
              </span>
            </div>
          )}
          <button
            onClick={handleLogout}
            aria-label="Log out"
            className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded"
          >
            <LogOut size={16} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      {/* ── Mobile menu overlay (< lg) ─────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="absolute left-0 top-0 bottom-0 w-64 bg-brand-dark flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <QrCode size={20} color="white" />
                <span className="text-white font-bold">Livelihood QR</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 rounded-lg hover:bg-white/10 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
              {visibleNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] ${
                    isActive(item.href)
                      ? 'bg-brand text-white'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon size={18} className="shrink-0" />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="px-4 py-4 border-t border-white/10 flex flex-col gap-3">
              {role && (
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full self-start ${roleBadgeClass}`}>
                  {ROLE_LABELS[role]}
                </span>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm text-white/70 hover:text-white"
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Main area ──────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col lg:pl-60 min-w-0">

        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-brand-dark text-white">
          <div className="flex items-center gap-2 px-4 py-3 min-h-[56px] lg:px-6">

            {/* Hamburger (tablet + phone, hidden on desktop) */}
            <button
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu size={22} aria-hidden="true" />
            </button>

            {showBack && (
              <Link
                href={backHref}
                aria-label="Go back"
                className="p-1 rounded-lg hover:bg-white/10 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </Link>
            )}

            <h1 className="flex-1 font-bold text-lg truncate">{title ?? 'Livelihood QR'}</h1>

            {/* Role badge (desktop only — sidebar shows it too) */}
            {role && (
              <span className={`hidden lg:inline text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${roleBadgeClass}`}>
                {ROLE_LABELS[role]}
              </span>
            )}

            {/* Logout (top bar — always visible on mobile, hidden on desktop where sidebar has it) */}
            <button
              onClick={handleLogout}
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              aria-label="Log out"
            >
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Flash banners */}
        {flash?.error && (
          <div className="px-4 pt-3 lg:px-8 max-w-7xl mx-auto w-full">
            <div className="rounded-xl bg-brand-tint border border-rose-200 px-4 py-3 text-sm text-danger font-medium">
              {flash.error}
            </div>
          </div>
        )}
        {flash?.success && (
          <div className="px-4 pt-3 lg:px-8 max-w-7xl mx-auto w-full">
            <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-800 font-medium">
              {flash.success}
            </div>
          </div>
        )}

        {/* Page content
            Phone:   full width, 16px padding, bottom padding clears tab bar
            Tablet:  centered up to 720px
            Desktop: full max-w-7xl, 32px padding, no bottom tab bar padding needed */}
        <main className="flex-1 w-full mx-auto
          px-4 pb-28
          md:max-w-3xl md:px-6
          lg:max-w-7xl lg:px-8 lg:pb-8 lg:pt-2">
          {children}
        </main>

        {/* ── Bottom tab bar (phone + tablet, hidden lg+) ─────────────────── */}
        <nav
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200"
          aria-label="Main navigation"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="flex items-end justify-around px-2 pt-2 pb-2 max-w-lg mx-auto">
            {bottomTabs.map(({ href, label, icon: Icon, center }) =>
              center ? (
                <Link
                  key={href}
                  href={href}
                  aria-label={label}
                  aria-current={isActive(href) ? 'page' : undefined}
                  className="flex flex-col items-center -mt-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-full"
                >
                  <span className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                    isActive(href) ? 'bg-brand' : 'bg-brand-dark'
                  }`}>
                    <Icon size={26} color="white" aria-hidden="true" />
                  </span>
                  <span className={`text-[10px] mt-1 font-medium ${isActive(href) ? 'text-brand' : 'text-gray-500'}`}>
                    {label}
                  </span>
                </Link>
              ) : (
                <Link
                  key={href}
                  href={href}
                  aria-label={label}
                  aria-current={isActive(href) ? 'page' : undefined}
                  className="flex flex-col items-center gap-0.5 min-w-[48px] py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <Icon size={22} className={isActive(href) ? 'text-brand' : 'text-gray-400'} aria-hidden="true" />
                  <span className={`text-[10px] font-medium ${isActive(href) ? 'text-brand' : 'text-gray-500'}`}>
                    {label}
                  </span>
                </Link>
              ),
            )}
          </div>
        </nav>

      </div>
    </div>
  )
}
