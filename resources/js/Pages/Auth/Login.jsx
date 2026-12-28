import { useId } from 'react'
import { useForm, usePage } from '@inertiajs/react'
import { QrCode, Eye, EyeOff, Loader } from 'lucide-react'
import { useState } from 'react'

export default function Login() {
  const emailId    = useId()
  const passwordId = useId()
  const { errors } = usePage().props

  const { data, setData, post, processing } = useForm({
    email:    '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    post('/login')
  }

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-x-hidden bg-brand-900">

      {/* Background image */}
      <div className="login-bg-blur" aria-hidden="true" />

      {/* Dark overlay */}
      <div className="fixed inset-0 z-[1] bg-brand-900/40" aria-hidden="true" />

      {/* Page content */}
      <div className="relative z-10 w-full max-w-sm md:max-w-md px-4 py-10 flex flex-col gap-5">

        {/* Logo */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-14 h-14 bg-brand-700 rounded-2xl flex items-center justify-center shadow-lg">
            <QrCode size={30} color="white" aria-hidden="true" />
          </div>
          <h1 className="text-white text-2xl font-bold tracking-tight">Livelihood QR</h1>
        </div>

        {/* Sign-in card */}
        <div className="bg-white rounded-2xl shadow-xl px-6 py-7 flex flex-col gap-4">
          <h2 className="text-ink font-bold text-lg">Sign In</h2>

          {/* Server-side credential error */}
          {errors.email && (
            <div
              role="alert"
              className="bg-danger-bg border border-brand-200 rounded-xl px-4 py-3 text-sm text-danger font-medium"
            >
              {errors.email}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

            {/* Email */}
            <div className="flex flex-col gap-1">
              <label htmlFor={emailId} className="text-sm font-medium text-ink">
                Email
              </label>
              <input
                id={emailId}
                type="email"
                autoComplete="email"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck="false"
                autoFocus={window.matchMedia('(hover:hover)').matches}
                value={data.email}
                onChange={(e) => setData('email', e.target.value)}
                aria-invalid={!!errors.email}
                placeholder="you@example.com"
                className={`w-full rounded-xl border px-4 py-2.5 text-base bg-white min-h-[44px]
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus:border-transparent transition-colors
                  ${errors.email ? 'border-danger' : 'border-border hover:border-brand-500'}`}
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <label htmlFor={passwordId} className="text-sm font-medium text-ink">
                Password
              </label>
              <div className="relative">
                <input
                  id={passwordId}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={data.password}
                  onChange={(e) => setData('password', e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border px-4 pr-12 py-2.5 text-base bg-white min-h-[44px]
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus:border-transparent transition-colors
                    hover:border-brand-500"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-0 top-0 h-full w-11 flex items-center justify-center text-ink-3
                    hover:text-ink transition-colors rounded-r-xl
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-inset"
                >
                  {showPassword
                    ? <EyeOff size={18} aria-hidden="true" />
                    : <Eye    size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={processing}
              className="w-full min-h-[52px] rounded-xl bg-brand-700 text-white font-semibold text-base
                flex items-center justify-center gap-2
                hover:bg-brand-600 active:bg-brand-800 transition-colors duration-150
                disabled:opacity-60 disabled:cursor-not-allowed
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2"
            >
              {processing && <Loader size={18} className="animate-spin" aria-hidden="true" />}
              {processing ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Footer note */}
        <p className="text-white/40 text-[11px] text-center leading-relaxed px-2">
          <span className="font-semibold text-white/50">Sample data only.</span>{' '}
          No real personal information is used (Data Privacy Act of 2012 / RA 10173).
        </p>

      </div>
    </div>
  )
}
