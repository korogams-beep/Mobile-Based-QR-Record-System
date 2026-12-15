import { useEffect, useRef } from 'react'

export default function QrScanner({ onResult }) {
  const scannerRef = useRef(null)
  const instanceRef = useRef(null)

  useEffect(() => {
    let scanner
    import('html5-qrcode').then(({ Html5QrcodeScanner }) => {
      scanner = new Html5QrcodeScanner(
        'qr-reader',
        { fps: 10, qrbox: { width: 240, height: 240 } },
        false,
      )
      scanner.render(
        (text) => {
          onResult(text)
          scanner.clear().catch(() => {})
        },
        () => {},
      )
      instanceRef.current = scanner
    })

    return () => {
      instanceRef.current?.clear().catch(() => {})
    }
  }, [onResult])

  return <div id="qr-reader" ref={scannerRef} className="w-full" />
}
