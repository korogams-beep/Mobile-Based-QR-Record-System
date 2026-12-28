import { QRCodeSVG } from 'qrcode.react'
import Card from './ui/Card'
import Button from './ui/Button'
import { Download } from 'lucide-react'

export default function QrCard({ token, name }) {
  const qrValue = `${window.location.origin}/lookup/${token}`

  function handleDownload() {
    const svg = document.getElementById('qr-svg')
    if (!svg) return
    const svgData = new XMLSerializer().serializeToString(svg)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(svgBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${name.replace(/\s+/g, '-')}-QR.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card className="p-5 flex flex-col items-center gap-4">
      {/* White border keeps the QR scannable regardless of card background */}
      <div className="p-3 bg-white rounded-xl border border-[#E6DEDA]">
        <QRCodeSVG
          id="qr-svg"
          value={qrValue}
          size={176}
          level="M"
          bgColor="#ffffff"
          fgColor="#000000"
        />
      </div>
      <p className="text-sm font-semibold text-ink text-center">{name}</p>
      <p className="text-xs font-mono text-ink-2 break-all text-center">{token}</p>
      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5 w-auto"
        onClick={handleDownload}
      >
        <Download size={15} aria-hidden="true" />
        Save QR Code
      </Button>
    </Card>
  )
}
