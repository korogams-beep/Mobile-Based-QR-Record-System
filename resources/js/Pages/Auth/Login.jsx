import { useState, useId } from 'react'
import { router } from '@inertiajs/react'
import { QrCode, Users, ShieldCheck, Eye, EyeOff, Loader } from 'lucide-react'
import { demoAccounts } from '../../data/mock'

// ─── Demo account quick-login definitions ────────────────────────────────────
const DEMO_ROLES = [
  {
    role:        'staff',
    label:       'Field Staff',
    description: 'Register, upload, scan',
    icon:        Users,
    username:    'staff1',
    password:    'demo1234',
  },
  {
    role:        'admin',
    label:       'Administrator',
    description: 'Review, analytics, reports',
    icon:        ShieldCheck,
    username:    'admin1',
    password:    'demo1234',
  },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────
function validate(username, password) {
  const errors = {}
  if (!username.trim()) errors.username = 'Enter your username.'
  if (!password)        errors.password = 'Enter your password.'
  return errors
}

// Replace with real authentication when the backend is built.
function authenticate(username, password) {
  return demoAccounts.find(
    (a) => a.username === username.trim() && a.password === password,
  ) ?? null
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Login() {
  const usernameId  = useId()
  const passwordId  = useId()
  const usernameErr = `${usernameId}-err`
  const passwordErr = `${passwordId}-err`

  const [username,      setUsername]      = useState('')
  const [password,      setPassword]      = useState('')
  const [showPassword,  setShowPassword]  = useState(false)
  const [fieldErrors,   setFieldErrors]   = useState({})
  const [credentialErr, setCredentialErr] = useState('')
  const [submitting,    setSubmitting]    = useState(false)
  const [demoLoading,   setDemoLoading]   = useState(null) // role key while loading

  // ── Clear credential error on any input change ──────────────────────────
  function onUsernameChange(e) {
    setUsername(e.target.value)
    if (credentialErr) setCredentialErr('')
    if (fieldErrors.username) setFieldErrors((p) => { const n = { ...p }; delete n.username; return n })
  }
  function onPasswordChange(e) {
    setPassword(e.target.value)
    if (credentialErr) setCredentialErr('')
    if (fieldErrors.password) setFieldErrors((p) => { const n = { ...p }; delete n.password; return n })
  }

  // ── Typed form submit ───────────────────────────────────────────────────
  function handleSubmit(e) {
    e.preventDefault()
    const errors = validate(username, password)
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return }

    const account = authenticate(username, password)
    if (!account) {
      setCredentialErr('Incorrect username or password. Try again or use a demo account.')
      return
    }

    setSubmitting(true)
    // Replace with real authentication when the backend is built.
    router.post('/demo-login', { role: account.role })
  }

  // ── One-click demo login ────────────────────────────────────────────────
  function handleDemoLogin(role) {
    setDemoLoading(role)
    router.post('/demo-login', { role })
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-x-hidden bg-brand-dark">

      {/* ── Background image layer (blurred, scaled to hide edges) ──────── */}
      <div className="login-bg-blur" aria-hidden="true" />

      {/* ── Dark crimson overlay (40% opacity) ─────────────────────────── */}
      <div className="fixed inset-0 z-[1] bg-brand-dark/40" aria-hidden="true" />

      {/* ── Page content ─────────────────────────────────────────────────── */}
      <div className="relative z-10 w-full max-w-sm md:max-w-md px-4 py-8 flex flex-col gap-5">

        {/* Logo / app name */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-14 h-14 bg-brand rounded-2xl flex items-center justify-center shadow-lg">
            <QrCode size={30} color="white" aria-hidden="true" />
          </div>
          <h1 className="text-white text-2xl font-bold tracking-tight">Livelihood QR</h1>
          <p className="text-white/70 text-sm leading-snug max-w-xs">
            Mobile-Based Record Management System
          </p>
        </div>

        {/* ── Sign-in card ─────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-xl px-6 py-7 flex flex-col gap-4">
          <h2 className="text-brand-dark font-bold text-lg">Sign In</h2>

          {/* Credential error banner */}
          {credentialErr && (
            <div
              role="alert"
              className="bg-brand-tint border border-brand-bright rounded-xl px-4 py-3 text-sm text-danger font-medium"
            >
              {credentialErr}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

            {/* Username */}
            <div className="flex flex-col gap-1">
              <label htmlFor={usernameId} className="text-sm font-medium text-brand-dark">
                Username
              </label>
              <input
                id={usernameId}
                type="text"
                autoComplete="username"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck="false"
                // autofocus only on devices with a physical keyboard
                autoFocus={window.matchMedia('(hover:hover)').matches}
                value={username}
                onChange={onUsernameChange}
                aria-invalid={!!fieldErrors.username}
                aria-describedby={fieldErrors.username ? usernameErr : undefined}
                placeholder="e.g. staff1"
                className={`w-full rounded-xl border px-4 py-2.5 text-base bg-white min-h-[44px]
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus:border-transparent transition-colors
                  ${fieldErrors.username ? 'border-danger focus-visible:ring-danger' : 'border-gray-300 hover:border-brand-bright'}`}
              />
              {fieldErrors.username && (
                <p id={usernameErr} role="alert" className="text-sm text-danger">{fieldErrors.username}</p>
              )}
            </div>

            {/* Password + show/hide toggle */}
            <div className="flex flex-col gap-1">
              <label htmlFor={passwordId} className="text-sm font-medium text-brand-dark">
                Password
              </label>
              <div className="relative">
                <input
                  id={passwordId}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={onPasswordChange}
                  aria-invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? passwordErr : undefined}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border px-4 pr-12 py-2.5 text-base bg-white min-h-[44px]
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus:border-transparent transition-colors
                    ${fieldErrors.password ? 'border-danger focus-visible:ring-danger' : 'border-gray-300 hover:border-brand-bright'}`}
                />
                {/* Show / hide toggle — 44px tap area */}
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-0 top-0 h-full w-11 flex items-center justify-center text-gray-400
                    hover:text-brand-dark transition-colors rounded-r-xl
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
                >
                  {showPassword
                    ? <EyeOff size={18} aria-hidden="true" />
                    : <Eye    size={18} aria-hidden="true" />
                  }
                </button>
              </div>
              {fieldErrors.password && (
                <p id={passwordErr} role="alert" className="text-sm text-danger">{fieldErrors.password}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[52px] rounded-xl bg-brand text-white font-semibold text-base
                flex items-center justify-center gap-2
                hover:bg-brand-dark active:bg-brand-dark transition-colors
                disabled:opacity-60 disabled:cursor-not-allowed
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              {submitting && <Loader size={18} className="animate-spin" aria-hidden="true" />}
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* ── Demo accounts ────────────────────────────────────────────── */}
        <div className="flex flex-col gap-3">

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/25" />
            <span className="text-white/60 text-xs font-medium whitespace-nowrap">or use a demo account</span>
            <div className="flex-1 h-px bg-white/25" />
          </div>

          {/* Two demo buttons — stack on phone, side-by-side on sm+ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_ROLES.map(({ role, label, description, icon: Icon, username: demoUser, password: demoPass }) => {
              const loading = demoLoading === role
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleDemoLogin(role)}
                  disabled={demoLoading !== null}
                  aria-label={`Sign in as ${label}`}
                  className="relative min-h-[64px] rounded-xl bg-white/10 border border-white/25 backdrop-blur-sm
                    text-left px-4 py-3 flex items-start gap-3 group
                    hover:bg-white/20 hover:border-white/40 active:bg-white/15 transition-colors
                    disabled:opacity-60 disabled:cursor-not-allowed
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-1 focus-visible:ring-offset-transparent"
                >
                  <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    role === 'admin' ? 'bg-gold/20 text-gold' : 'bg-white/20 text-white'
                  }`}>
                    {loading
                      ? <Loader size={18} className="animate-spin" aria-hidden="true" />
                      : <Icon size={18} aria-hidden="true" />
                    }
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm leading-tight">{label}</p>
                    <p className="text-white/60 text-xs mt-0.5">{description}</p>
                    <p className="text-white/40 text-[10px] mt-1 font-mono">
                      {demoUser} / {demoPass}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* ── Footer note ──────────────────────────────────────────────── */}
        <p className="text-white/40 text-[11px] text-center leading-relaxed px-2">
          <span className="font-semibold text-white/50">Demo only.</span> All data is sample data only. No real personal information is used (Data Privacy Act of 2012 / RA 10173).
        </p>

      </div>
    </div>
  )
}
