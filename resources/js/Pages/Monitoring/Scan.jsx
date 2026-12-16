import { useState, useCallback } from 'react'
import { router } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import Input from '../../Components/ui/Input'
import QrScanner from '../../Components/QrScanner'
import { QrCode, Zap, AlertCircle } from 'lucide-react'

// ─── Dev flag ─────────────────────────────────────────────────────────────────
// Set to false before the final demo to hide the simulate buttons.
const SHOW_SIMULATE = true

const SIMULATE_TOKENS = [
  { label: 'Eligible — Maria Santos',              token: 'tok-maria-santos-aabbcc' },
  { label: 'Eligible — Lorna Reyes',               token: 'tok-lorna-reyes-ddeeff' },
  { label: 'Warning (yearly limit) — Carla Bautista', token: 'tok-carla-bautista-gghhii' },
]

export default function Scan() {
  const [scanning, setScanning]         = useState(false)
  const [cameraBlocked, setCameraBlocked] = useState(false)
  const [manualCode, setManualCode]     = useState('')
  const [manualError, setManualError]   = useState('')

  const handleResult = useCallback((text) => {
    let token = text
    try {
      const url = new URL(text)
      const parts = url.pathname.split('/')
      token = parts[parts.length - 1]
    } catch {}
    router.visit(`/lookup/${token}`)
  }, [])

  function handleOpenCamera() {
    if (typeof window !== 'undefined' && !window.isSecureContext &&
        window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      setCameraBlocked(true); setScanning(false); return
    }
    setCameraBlocked(false); setScanning(true)
  }

  function handleManualLookup(e) {
    e.preventDefault()
    const trimmed = manualCode.trim()
    if (!trimmed) { setManualError('Enter a lookup code or QR token.'); return }
    setManualError('')
    handleResult(trimmed)
  }

  return (
    <MobileLayout title="Scan QR Code">
      {/* Center camera on large screens, instructions beside on lg+ */}
      <div className="py-4 flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-8">

        {/* Camera / blocked state — square viewport max 420px */}
        <div className="flex-1 flex flex-col gap-4 items-center">
          {cameraBlocked ? (
            <Card className="w-full max-w-md p-5 flex flex-col items-center gap-3 text-center">
              <AlertCircle size={40} className="text-brand-700" aria-hidden="true" />
              <p className="text-base font-bold text-ink">Camera access is blocked</p>
              <p className="text-sm text-ink-2">
                Allow camera permission in your browser settings and open the page over HTTPS.
              </p>
              <Button size="lg" onClick={handleOpenCamera}>Try Again</Button>
            </Card>
          ) : (
            <Card className="w-full max-w-md p-5 flex flex-col gap-4">
              <div className="flex flex-col items-center gap-2">
                <QrCode size={40} className="text-brand-700" aria-hidden="true" />
                <p className="text-ink font-semibold">Point camera at the QR code</p>
                <p className="text-xs text-ink-2 text-center">
                  Camera requires HTTPS. Use a tunnel for testing on a real phone.
                </p>
              </div>
              {!scanning ? (
                <div className="flex flex-col gap-2">
                  <Button size="lg" onClick={handleOpenCamera}>Open Camera</Button>
                  <button
                    type="button"
                    onClick={() => setCameraBlocked(true)}
                    className="text-xs text-ink-2 hover:text-brand-700 underline py-1"
                  >
                    Preview camera-blocked state
                  </button>
                </div>
              ) : (
                /* Square scanner capped at 420px */
                <div className="rounded-xl overflow-hidden w-full aspect-square max-w-[420px] mx-auto">
                  <QrScanner onResult={handleResult} />
                </div>
              )}
            </Card>
          )}

          {/* Manual lookup */}
          <Card className="w-full max-w-md p-4 flex flex-col gap-3">
            <p className="text-sm font-semibold text-brand-dark">Enter code manually</p>
            <form onSubmit={handleManualLookup} className="flex flex-col gap-3">
              <Input
                label="Lookup code"
                placeholder="Paste or type the code under the QR"
                value={manualCode}
                onChange={(e) => { setManualCode(e.target.value); if (manualError) setManualError('') }}
                error={manualError}
              />
              <Button type="submit" variant="secondary" size="sm" className="w-full">Look Up</Button>
            </form>
          </Card>
        </div>

        {/* Simulate scan — beside camera on desktop, below on phone */}
        {SHOW_SIMULATE && (
          <div className="w-full lg:w-72 shrink-0">
            <Card className="p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-gold" />
                <p className="text-sm font-semibold text-ink">Simulate Scan</p>
                <span className="ml-auto text-[10px] bg-[#FBEFD9] text-[#B45309] px-1.5 py-0.5 rounded font-semibold">DEV ONLY</span>
              </div>
              <p className="text-xs text-ink-2">Test both result states without a real QR code.</p>
              <div className="flex flex-col gap-2">
                {SIMULATE_TOKENS.map(({ label, token }) => (
                  <Button
                    key={token}
                    variant="secondary"
                    size="sm"
                    onClick={() => router.visit(`/lookup/${token}`)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        )}

      </div>
    </MobileLayout>
  )
}
