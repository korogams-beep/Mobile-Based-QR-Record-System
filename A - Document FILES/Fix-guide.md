# Fix Guide: problems in the current code

Found by reading your ZIP. These fixes have not been run, so test each one.

| # | Fix | When |
|---|---|---|
| 1 | PHP version | Before backend |
| 2 | Timezone and "today" | Before backend |
| 3 | Service worker caches private data | Before backend |
| 4 | Staff can change the program on a release | With backend Step 7 |
| 5 | Upload forces the camera | With Step 5 |
| 6 | No code shown under the QR | With Step 6 |
| 7 | Remarks carry over between people | With Step 6 |
| 8 | Scanner can stay on after leaving the page | Any time |
| 9 | Demo tools still visible | With Steps 3 and 7 |
| 10 | Default test will fail | With Step 12 |

---

## 1. PHP version

`composer.json` says `^8.3`, but your `composer.lock` has Symfony 8.2 packages that need **PHP 8.4.1 or newer**. On older PHP, `composer install` fails.

Install PHP 8.4.1+ on every member's computer and on the server. Then in `composer.json`:

```json
"php": "^8.4.1",
```

```bash
php -v
composer update --lock
composer install
```

**Check:** `composer check-platform-reqs` shows no failures.

## 2. Timezone and "today"

In `config/app.php`:

```php
'timezone' => 'Asia/Manila',
```

`toISOString()` gives the UTC date, which is yesterday before 8 AM in the Philippines. In `LogAssistance.jsx`, `Beneficiaries/Create.jsx` and `Admin/Reports.jsx`, replace `new Date().toISOString().split('T')[0]` with:

```js
new Date().toLocaleDateString('en-CA')
```

**Check:** set your computer clock to 7 AM. The date field still shows today.

## 3. Service worker caches private data

`public/sw.js` stores every same-origin GET, including page data and documents, so they stay on the phone after logout. In that file, change the cache name to `livelihood-qr-v2`, remove `'/'` from `SHELL`, and replace the whole `fetch` listener:

```js
self.addEventListener('fetch', (e) => {
  const { request } = e
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).catch(() => caches.match('/offline.html')))
    return
  }

  // Only static files may be cached
  if (!url.pathname.startsWith('/build/') && !url.pathname.startsWith('/icons/')) return

  e.respondWith(
    caches.match(request).then((hit) => hit || fetch(request).then((res) => {
      if (res.ok) {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put(request, copy))
      }
      return res
    }))
  )
})
```

**Check:** in browser DevTools, open Application, then Cache Storage. You see only build files, icons and `offline.html`.

## 4. Program can be changed on a release

In `Monitoring/LogAssistance.jsx`, replace the Program `<Select>` with read-only text, and remove `programs` from the import:

```jsx
<p className="text-sm text-ink-2">
  Program: <span className="font-semibold text-ink">{beneficiary.program}</span>
</p>
```

The server must also take the program from the record (Backend-guide.md, Step 7).

## 5. Upload forces the camera

In `Components/DocumentTile.jsx`, delete this line:

```jsx
capture="environment"
```

**Check:** on a phone, you can choose either the camera or a saved file.

## 6. No code under the QR

In `Components/QrCard.jsx`, under the name:

```jsx
<p className="text-xs font-mono text-ink-2 break-all text-center">{token}</p>
```

The **Save QR Code** button saves only the QR image, so write or print the code on the card too.

## 7. Remarks carry over between people

In `Admin/ReviewQueue.jsx`:

```jsx
<ReviewDetailPanel key={selected.id} beneficiary={selected} />
```

## 8. Scanner can stay on

The scanner loads with a delayed `import()`. If you leave the page before it finishes, it can still start. In `Components/QrScanner.jsx`, replace the `useEffect`:

```jsx
useEffect(() => {
  let cancelled = false
  import('html5-qrcode').then(({ Html5QrcodeScanner }) => {
    if (cancelled) return
    const scanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: { width: 240, height: 240 } }, false)
    scanner.render((text) => {
      scanner.clear().catch(() => {})
      onResult(text)
    }, () => {})
    instanceRef.current = scanner
  })

  return () => {
    cancelled = true
    instanceRef.current?.clear().catch(() => {})
    instanceRef.current = null
  }
}, [onResult])
```

## 9. Demo tools still visible

- `Auth/Login.jsx`: remove the demo buttons, the printed passwords and `demoAccounts`.
- `Monitoring/Scan.jsx`: set `SHOW_SIMULATE = false` and delete the "Preview camera-blocked state" button.
- `routes/web.php`: delete `/demo-login`.

Do these only after real login works.

## 10. Default test

`tests/Feature/ExampleTest.php` expects `/` to return 200, but it redirects to login. Delete the file and add the tests in Backend-guide.md, Step 12.
