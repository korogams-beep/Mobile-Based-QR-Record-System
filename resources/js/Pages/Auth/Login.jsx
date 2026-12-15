import { router } from '@inertiajs/react'
import { QrCode, Users, ShieldCheck } from 'lucide-react'
import { ROLE_LABELS } from '../../lib/permissions'

const roleIcons = {
  staff: Users,
  admin: ShieldCheck,
}

const roleDescriptions = {
  staff: 'Register beneficiaries, upload documents, scan QR, log assistance.',
  admin: 'Everything Field Staff can do, plus review documents, approve beneficiaries, view analytics, and export reports.',
}

function login(role) {
  router.post('/demo-login', { role })
}

export default function Login() {
  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm flex flex-col gap-6">

        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="bg-white/10 rounded-2xl p-4">
            <QrCode size={48} color="white" />
          </div>
          <h1 className="text-white text-2xl font-bold">Livelihood QR</h1>
          <p className="text-white/70 text-sm text-center">
            Mobile Record Management System
          </p>
        </div>

        {/* Role picker card */}
        <div className="bg-white rounded-2xl p-6 flex flex-col gap-4 shadow-lg">
          <div>
            <h2 className="text-brand-dark font-bold text-lg">Sign In</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Demo mode — pick your role to continue.
            </p>
          </div>

          {Object.entries(ROLE_LABELS).map(([role, label]) => {
            const Icon = roleIcons[role]
            return (
              <button
                key={role}
                onClick={() => login(role)}
                className={`w-full flex items-start gap-4 rounded-xl border-2 p-4 text-left transition-colors hover:bg-surface active:scale-[0.98] ${
                  role === 'admin'
                    ? 'border-gold hover:border-gold'
                    : 'border-brand-dark hover:border-brand'
                }`}
              >
                <span className={`mt-0.5 shrink-0 ${role === 'admin' ? 'text-gold' : 'text-brand-dark'}`}>
                  <Icon size={22} />
                </span>
                <div>
                  <p className={`font-semibold ${role === 'admin' ? 'text-gold' : 'text-brand-dark'}`}>
                    Continue as {label}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                    {roleDescriptions[role]}
                  </p>
                </div>
              </button>
            )
          })}
        </div>

        <p className="text-white/40 text-xs text-center">
          Livelihood Office · University of Cabuyao
        </p>
      </div>
    </div>
  )
}
