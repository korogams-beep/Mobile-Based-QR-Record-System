# Frontend Guide: Inertia + React (JavaScript), Non-Functional UI First

This guide gets you from an empty folder to a clickable, phone-friendly UI with dummy data. No database. No real saving. The backend comes after, in the roadmap at the end.

Read SPEC.md for page names, props, and colors. This guide tells you the order to build things.

---

## Part A. Our mobile approach: mobile-first web app (PWA)

**Decision:** we build a mobile-first web app that can be installed on the phone home screen (a PWA). We are not building a native app.

Inertia does not care if the screen is a phone or a desktop. It only moves data from Laravel to React pages. Mobile comes from how we design the React side and how we deliver it.

### How it works

- **Layout:** Tailwind mobile-first classes, a bottom tab bar, big tap targets.
- **Camera for QR scanning:** the browser's camera access (`getUserMedia`), wrapped by the `html5-qrcode` package.
- **Photo capture for documents:** `<input type="file" accept="image/*" capture="environment">` opens the phone camera directly.
- **Install on home screen:** a `manifest.json` and icons make the site installable. It then opens full screen without the browser bar (Step 16).

### Things to know

- **Camera needs HTTPS.** It works on `localhost`, but not on a plain `http://192.168.x.x` address. For phone testing, use a tunnel (Cloudflare Tunnel or ngrok) that gives you an HTTPS link.
- **Needs internet.** Inertia asks the Laravel server for each page. This matches our stated limitation (active internet required).
- **iPhone caveat:** camera works in Safari, but installed PWAs on iOS can be stricter. Test early.
- **Why not "offline-first"?** Inertia is server-driven, so true offline use would need extra work. It is outside our scope.

---

## Part B. Frontend Step-by-Step

### Step 0. Install the tools

You need: PHP 8.4.1 or newer, Composer, Node.js 20 or newer, and Git. Check with:

```bash
php -v
composer -V
node -v
npm -v
```

### Step 1. Create the Laravel project

```bash
composer create-project laravel/laravel livelihood-qr
cd livelihood-qr
```

If it asks about a starter kit, choose **none**. The starter kits use TypeScript, and we want plain JavaScript.

### Step 2. Install the Inertia server side

```bash
composer require inertiajs/inertia-laravel
php artisan inertia:middleware
```

Open `bootstrap/app.php` and add the middleware to the web group:

```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->web(append: [
        \App\Http\Middleware\HandleInertiaRequests::class,
    ]);
})
```

### Step 3. Make the root template

Create `resources/views/app.blade.php`:

```blade
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#0B4A2B">
    <title inertia>Livelihood QR</title>
    @viteReactRefresh
    @vite(['resources/js/app.jsx'])
    @inertiaHead
</head>
<body>
    @inertia
</body>
</html>
```

Then open `app/Http/Middleware/HandleInertiaRequests.php` and make sure `protected $rootView = 'app';`.

### Step 4. Install the React side

```bash
npm install react react-dom @inertiajs/react
npm install -D @vitejs/plugin-react
npm install lucide-react recharts qrcode.react html5-qrcode
```

Edit `vite.config.js` to add the React plugin:

```js
import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    laravel({ input: ['resources/css/app.css', 'resources/js/app.jsx'], refresh: true }),
    react(),
    tailwindcss(),
  ],
})
```

If your Laravel version did not ship `@tailwindcss/vite`, run `npm install -D tailwindcss @tailwindcss/vite` first.

### Step 5. Create the Inertia entry file

Create `resources/js/app.jsx`:

```jsx
import '../css/app.css'
import { createInertiaApp } from '@inertiajs/react'
import { createRoot } from 'react-dom/client'

createInertiaApp({
  resolve: (name) => {
    const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true })
    return pages[`./Pages/${name}.jsx`]
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />)
  },
})
```

Delete the unused `resources/js/app.js` and `bootstrap.js` if they exist.

### Step 6. Set up Tailwind and our colors

In `resources/css/app.css`:

```css
@import 'tailwindcss';

@theme {
  --color-brand-dark: #0B4A2B;
  --color-brand: #0E7A3E;
  --color-gold: #C9A21B;
  --color-danger: #D64545;
  --color-surface: #F7F8F5;
}

body {
  background: var(--color-surface);
  padding-bottom: env(safe-area-inset-bottom);
}
```

Now `bg-brand-dark`, `text-gold`, `bg-danger`, and so on work as classes.

### Step 7. Smoke test (do this before building more)

Create `resources/js/Pages/Dashboard.jsx`:

```jsx
export default function Dashboard() {
  return <h1 className="p-6 text-2xl font-bold text-brand-dark">It works</h1>
}
```

In `routes/web.php`:

```php
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => Inertia::render('Dashboard'));
```

Run two terminals:

```bash
php artisan serve
npm run dev
```

Open http://localhost:8000. If you see "It works" in green, Inertia is wired up. Fix this first before moving on.

### Step 8. Create the folders

```
resources/js/
  Pages/       (Auth, Beneficiaries, Requirements, Monitoring, Admin)
  Layouts/
  Components/  (ui, charts)
  data/
```

Follow the structure in SPEC.md section 4.

### Step 9. Create the dummy data

Create `resources/js/data/mock.js` with the shapes from SPEC.md section 6. Include:

- 8 to 10 beneficiaries in mixed states: pending, approved, rejected.
- Each with 3 documents in different statuses (pending, incomplete, verified, rejected, with remarks on the last two).
- Assistance logs for some of them.
- **One beneficiary who already hit the yearly limit.** This powers the Warning screen.
- Chart data: per barangay, per program, requirement status, monthly trend.

Use made-up names only.

### Step 10. Build the layout

Create `Layouts/MobileLayout.jsx`:

- Top bar with the page title and a back button.
- A centered column (`max-w-md mx-auto min-h-screen`) so desktop looks like a phone.
- Bottom tab bar with Home, Beneficiaries, a big center **Scan** button, and for admins Review and Analytics.
- Use `<Link>` from `@inertiajs/react` for tabs, so pages change without full reloads.
- Use a placeholder role for now, such as `const role = 'admin'` at the top. The real role picker, tab filtering, and page blocking are added later by following ROLE_ACCESS_GUIDE.md.

### Step 11. Build the small reusable pieces

Build these first, because every page uses them:

1. `ui/Button`, `ui/Input`, `ui/Select`, `ui/Card`
2. `StatusBadge` (document: pending, incomplete, verified, rejected. Beneficiary: pending, approved, rejected) with icon and label
3. `StatCard` (number and label)
4. `BeneficiaryCard` (name, barangay, program, status badge)
5. `DocumentTile` (thumbnail, type, status, remarks)
6. `QrCard` (uses `qrcode.react`, shows name under the QR)

### Step 12. Build the pages in this order

Build in the order a user would travel, so you can click through as you go.

| # | Page | What to include |
|---|------|----------------|
| 1 | `Auth/Login` | Email, password, big green button. Button just goes to `/` |
| 2 | `Dashboard` | Greeting, stat cards, two big buttons (Register, Scan), recent beneficiaries |
| 3 | `Beneficiaries/Index` | Search box, filter chips by status, list of `BeneficiaryCard` |
| 4 | `Beneficiaries/Create` | The 7 fields from the PRD. Fake submit shows a success message |
| 5 | `Beneficiaries/Show` | Profile, status, `QrCard` if approved, documents, assistance history |
| 6 | `Requirements/Upload` | Three `DocumentTile` slots with camera or file input, preview of chosen photo |
| 7 | `Monitoring/Scan` | `html5-qrcode` preview plus a **Simulate scan** button for testing without a QR |
| 8 | `Monitoring/Result` | Two visual states: green **Eligible** and red **Warning** with reason |
| 9 | `Monitoring/LogAssistance` | Program, date, type, amount. Fake submit and a "Saved" toast |
| 10 | `Admin/ReviewQueue` | List of pending beneficiaries |
| 11 | `Admin/ReviewShow` | Documents with Verify and Reject buttons, a remarks box, and Approve |
| 12 | `Admin/Analytics` | Stat cards and four charts using `recharts` |
| 13 | `Admin/Reports` | Choose CSV or PDF, fake download button |

Tips while building:
- For the file inputs, use `accept="image/*" capture="environment"` so phones open the camera.
- For the Result page, use a temporary toggle (a query like `?state=warning`) so you can see both states.
- Keep the fake submit simple: `onSubmit` calls `preventDefault()` and shows a toast.

### Step 13. Add the routes

Add one route per page in `routes/web.php`. For now each route only renders its page. Example:

```php
Route::get('/login', fn () => Inertia::render('Auth/Login'));
Route::get('/beneficiaries', fn () => Inertia::render('Beneficiaries/Index'));
Route::get('/beneficiaries/create', fn () => Inertia::render('Beneficiaries/Create'));
Route::get('/beneficiaries/{id}', fn ($id) => Inertia::render('Beneficiaries/Show', ['id' => $id]));
Route::get('/scan', fn () => Inertia::render('Monitoring/Scan'));
Route::get('/lookup/{token}', fn ($token) => Inertia::render('Monitoring/Result', ['token' => $token]));
Route::get('/admin/reviews', fn () => Inertia::render('Admin/ReviewQueue'));
Route::get('/admin/analytics', fn () => Inertia::render('Admin/Analytics'));
// ...the rest from SPEC.md section 5.1
```

Pages read from `mock.js` using the `id` or `token`. Later, the backend replaces `mock.js` with real props, and the page code barely changes.

### Step 14. Polish for phones

- Test at 360px wide in Chrome DevTools (device toolbar).
- Check every button is at least 44px tall.
- Check the bottom tab bar does not cover content (add bottom padding to pages).
- Check forms use the right keyboards (`type="tel"`, `type="date"`).
- Check status badges have text and not color only.

### Step 15. Test on a real phone

1. Run `php artisan serve --host=0.0.0.0` and `npm run dev -- --host`.
2. Phone and laptop on the same Wi-Fi: open `http://<laptop-ip>:8000`. This tests layout.
3. For the **camera**, you need HTTPS. Start a tunnel such as `cloudflared tunnel --url http://localhost:8000` and open the HTTPS link on your phone.

If the Vite dev server blocks the tunnel host, add the tunnel domain to `server.allowedHosts` in `vite.config.js`.

### Step 16. Make it installable (PWA)

1. Add `public/manifest.json` with name, `display: "standalone"`, `theme_color: "#0B4A2B"`, and 192px and 512px icons.
2. Link it in `app.blade.php`: `<link rel="manifest" href="/manifest.json">`.
3. Open the tunnel link on the phone and choose "Add to Home screen".

A service worker for caching can wait until Phase 4.

### Step 17. Frontend done checklist

- [ ] All 13 pages open from the UI with no typing of URLs.
- [ ] Both Eligible and Warning states are visible.
- [ ] All four charts render.
- [ ] Looks right at 360px wide.
- [ ] Camera preview opens on a real phone over HTTPS.
- [ ] "Add to Home screen" works and the app opens full screen.
- [ ] No red errors in the browser console.
- [ ] Screenshots taken for the class presentation.

---

## Part C. Backend Roadmap (later, short version)

The frontend is now built. For the backend, follow Backend-guide.md and Fix-guide.md. This list is only a summary.

Do these after the frontend is approved.

1. Set up SQLite in `.env` (`DB_CONNECTION=sqlite`). Create migrations and models from SPEC.md section 7.
2. Add seeders: barangays, programs, one admin, one staff, dummy beneficiaries.
3. Add login with roles and a `role` middleware (see ROLE_ACCESS_GUIDE.md, Part 2). Share the user through `HandleInertiaRequests`.
4. Replace mock data with real props in each controller, one page at a time.
5. Save registration with `useForm` from `@inertiajs/react`, starting as Pending.
6. Add document uploads on a private disk.
7. Add admin verify, reject, and approve. Generate the QR token on approval.
8. Build `/lookup/{token}` and the eligibility rule.
9. Build `POST /assistance` and refresh analytics.
10. Build the analytics queries, then CSV and PDF export.
11. Write feature tests for roles, approval, and eligibility.

Convert one page at a time and check it works before the next. This keeps changes small and easy to fix.
