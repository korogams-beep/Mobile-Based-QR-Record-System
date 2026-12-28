// Service Worker — Livelihood QR PWA
// Only caches static build assets and icons.
// Never caches Inertia page data, uploaded documents, or any authenticated response.

const CACHE = 'livelihood-qr-v2'

const SHELL = [
  '/offline.html',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
]

// Install: pre-cache static shell only (no app pages)
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  )
})

// Activate: remove old caches (clears any private data cached by v1)
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

// Fetch strategy:
//   non-GET / cross-origin  → skip (browser handles normally)
//   /build/* or /icons/*    → cache-first (Vite hashed assets are immutable)
//   navigation              → network-only, fallback to offline.html
//   everything else         → network-only, no caching (keeps private data off the device)
self.addEventListener('fetch', (e) => {
  const { request } = e
  const url = new URL(request.url)

  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  // Vite build assets and icons — immutable, safe to cache
  if (url.pathname.startsWith('/build/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(request, copy))
        }
        return res
      }))
    )
    return
  }

  // Navigation — network-only, fallback to offline page
  if (request.mode === 'navigate') {
    e.respondWith(
      fetch(request).catch(() => caches.match('/offline.html'))
    )
    return
  }

  // Everything else (Inertia data, documents, API) — network-only, never cached
})
