import { useEffect, useRef } from 'react'

export default function QrScanner({ onResult }) {
  const scannerRef = useRef(null)
  const instanceRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    import('html5-qrcode').then(({ Html5QrcodeScanner }) => {
      if (cancelled) return
      const scanner = new Html5QrcodeScanner(
        'qr-reader',
        { fps: 10, qrbox: { width: 240, height: 240 } },
        false,
      )
      scanner.render(
        (text) => {
          scanner.clear().catch(() => {})
          onResult(text)
        },
        () => {},
      )
      instanceRef.current = scanner
    })

    return () => {
      cancelled = true
      instanceRef.current?.clear().catch(() => {})
      instanceRef.current = null
    }
  }, [onResult])

  return <div id="qr-reader" ref={scannerRef} className="w-full" />
}
