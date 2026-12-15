import { useState, useCallback } from 'react'
import { router } from '@inertiajs/react'
import MobileLayout from '../../Layouts/MobileLayout'
import Card from '../../Components/ui/Card'
import Button from '../../Components/ui/Button'
import QrScanner from '../../Components/QrScanner'
import { QrCode, Zap } from 'lucide-react'

// Token that triggers Warning state for testing
const SIMULATE_TOKENS = [
  { label: 'Eligible — Maria Santos', token: 'tok-maria-santos-aabbcc' },
  { label: 'Eligible — Lorna Reyes', token: 'tok-lorna-reyes-ddeeff' },
  { label: 'Warning (yearly limit) — Carla Bautista', token: 'tok-carla-bautista-gghhii' },
]

export default function Scan() {
  const [scanning, setScanning] = useState(false)

  const handleResult = useCallback((text) => {
    // Extract token from URL or use raw text
    let token = text
    try {
      const url = new URL(text)
      const parts = url.pathname.split('/')
      token = parts[parts.length - 1]
    } catch {}
    router.visit(`/lookup/${token}`)
  }, [])

  return (
    <MobileLayout title="Scan QR Code">
      <div className="p-4 flex flex-col gap-5">
        <Card className="p-5 flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2">
            <QrCode size={40} className="text-brand" />
            <p className="text-brand-dark font-semibold">Point camera at the QR code</p>
            <p className="text-xs text-gray-500 text-center">
              Camera requires HTTPS. Use a tunnel for testing on a real phone.
            </p>
          </div>

          {!scanning ? (
            <Button size="lg" onClick={() => setScanning(true)}>
              Open Camera
            </Button>
          ) : (
            <div className="rounded-xl overflow-hidden">
              <QrScanner onResult={handleResult} />
            </div>
          )}
        </Card>

        {/* Simulate scan for testing without QR */}
        <Card className="p-4 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-gold" />
            <p className="text-sm font-semibold text-brand-dark">Simulate Scan</p>
          </div>
          <p className="text-xs text-gray-500">
            Use these buttons to test both result states without a real QR code.
          </p>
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
    </MobileLayout>
  )
}
