# Role-Based Access Guide (Field Staff and Administrator)

**Core idea:** every user who logs in has one role, either Field Staff or Administrator. The role decides which pages they can open and which buttons they see. We do this in two layers:

1. **Laravel middleware** blocks pages the role should not open. This is the real protection.
2. **React** hides buttons and tabs the role should not use. This is only for a clean screen.

Hiding a button is not security. Someone can still type the URL. That is why the middleware is required.

This guide matches the Use Case Diagram, PRD.md, and SPEC.md. It has two parts. **Part 1** is for the UI phase we are in now (fake login, no database). **Part 2** swaps the fake login for real accounts later. The middleware and the React helpers stay the same, so Part 1 work is not thrown away.

---

## 1. Who Is in the System

The Use Case Diagram has four actors. Only two of them log in.

| Actor | Logs in? | What they do |
|-------|:--------:|--------------|
| **Field Staff / Encoder** | Yes | Registers beneficiaries, uploads requirements, scans QR, checks history, logs assistance |
| **Administrator** | Yes | Everything Field Staff can do, plus verify or reject documents, approve beneficiaries, view analytics, and export reports |
| **Beneficiary** | No | Receives a QR code. Gets one generated when registered |
| **LGU / Auditor** | No | Receives the exported CSV or PDF report from the Administrator. Works outside the app in this version |

The Administrator inherits everything Field Staff can do (the hollow triangle arrow in the diagram).

### What each logged-in role can do

| Use case | Field Staff | Administrator |
|----------|:-----------:|:-------------:|
| Authenticate User (log in) | Yes | Yes |
| Register Beneficiary (includes Generate Unique QR) | Yes | Yes |
| Upload Requirements | Yes | Yes |
| Scan QR Code and Verify (includes Check Assistance History) | Yes | Yes |
| Flag Repeat Availment (shown automatically during a scan) | Yes | Yes |
| Log Assistance Release | Yes | Yes |
| Verify / Reject Docs | No | Yes |
| Approve Beneficiary | No | Yes |
| View Data Analysis | No | Yes |
| Export CSV / PDF Report | No | Yes |
| Manage Staff Accounts | No | Yes |
| View Assistance Log | No | Yes |

### How the LGU / Auditor gets the report

The Auditor has no account. The Administrator exports the CSV or PDF from the Analytics page, then gives the file to the Auditor outside the app, for example by email, a shared folder, or a printout. This is what the Use Case Diagram shows, since the Auditor is only connected to the export use case.

If your group later wants the Auditor to log in, add an `auditor` role to the permission map in Step 1 and to the middleware groups in Step 5. Nothing else needs to change. That would be a new decision, because it goes beyond the Use Case Diagram.

### Navigation per role

| Role | Bottom tabs |
|------|-------------|
| Field Staff | Home, People, Scan |
| Administrator | Home, People, Scan, Review, Analytics (the menu also has Assistance Log and Staff Accounts) |

Export is a button on the Analytics page, since the diagram shows Export as an extension of View Data Analysis. It does not need its own tab.

---

## 2. Part 1: Build It in the UI Phase

### Step 1. Create the permission map

Create `resources/js/lib/permissions.js`. This one file is the single source of truth for the front end.

```js
import { usePage } from '@inertiajs/react'

export const ROLE_LABELS = {
  staff: 'Field Staff',
  admin: 'Administrator',
}

export const PERMISSIONS = {
  'beneficiaries.view':    ['staff', 'admin'],
  'beneficiaries.create':  ['staff', 'admin'],
  'requirements.upload':   ['staff', 'admin'],
  'monitoring.scan':       ['staff', 'admin'],
  'assistance.log':        ['staff', 'admin'],
  'reviews.manage':        ['admin'],
  'analytics.view':        ['admin'],
  'reports.export':        ['admin'],
  'staff.manage':          ['admin'],
  'assistance.view':       ['admin'],
}

export function useAuth() {
  const { auth } = usePage().props
  const user = auth?.user ?? null
  const role = user?.role ?? null
  const can = (permission) => !!role && !!PERMISSIONS[permission]?.includes(role)
  return { user, role, can }
}
```

Create a small wrapper `resources/js/Components/Can.jsx`:

```jsx
import { useAuth } from '../lib/permissions'

export default function Can({ permission, children, fallback = null }) {
  const { can } = useAuth()
  return can(permission) ? children : fallback
}
```

Usage anywhere:

```jsx
<Can permission="reviews.manage">
  <Button>Approve</Button>
</Can>
```

### Step 2. Share the logged-in user with every page

Open `app/Http/Middleware/HandleInertiaRequests.php` and replace the `share` method:

```php
public function share(Request $request): array
{
    $role = $request->session()->get('demo_role');

    $names = [
        'staff' => 'Field Staff',
        'admin' => 'Administrator',
    ];

    return array_merge(parent::share($request), [
        'auth' => [
            'user' => $role ? ['name' => $names[$role], 'role' => $role] : null,
        ],
        'flash' => [
            'error'   => fn () => $request->session()->get('error'),
            'success' => fn () => $request->session()->get('success'),
        ],
    ]);
}
```

Now every React page can read `usePage().props.auth.user`.

### Step 3. Create the role middleware

```bash
php artisan make:middleware EnsureRole
```

Put this in `app/Http/Middleware/EnsureRole.php`:

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        // UI phase: the role comes from the session.
        // Backend phase: change this one line to $request->user()?->role
        $role = $request->session()->get('demo_role');

        if (! $role) {
            return redirect('/login');
        }

        if (! in_array($role, $roles)) {
            return redirect('/')->with('error', 'You do not have access to that page.');
        }

        return $next($request);
    }
}
```

Register a short name for it in `bootstrap/app.php`:

```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->web(append: [
        \App\Http\Middleware\HandleInertiaRequests::class,
    ]);

    $middleware->alias([
        'role' => \App\Http\Middleware\EnsureRole::class,
    ]);
})
```

### Step 4. Add the fake login and logout routes

In `routes/web.php`:

```php
use Illuminate\Http\Request;

Route::get('/login', fn () => Inertia::render('Auth/Login'));

Route::post('/demo-login', function (Request $request) {
    $data = $request->validate(['role' => 'required|in:staff,admin']);
    $request->session()->put('demo_role', $data['role']);
    return redirect('/');
});

Route::post('/logout', function (Request $request) {
    $request->session()->forget('demo_role');
    return redirect('/login');
});
```

### Step 5. Group your existing routes by who may open them

Wrap the routes you already have. **Keep your URLs the same.** Only the groups are new.

```php
// Field Staff and Administrator
Route::middleware('role:staff,admin')->group(function () {
    Route::get('/', fn () => Inertia::render('Dashboard'));
    Route::get('/beneficiaries', fn () => Inertia::render('Beneficiaries/Index'));
    Route::get('/beneficiaries/create', fn () => Inertia::render('Beneficiaries/Create'));
    Route::get('/beneficiaries/{id}', fn ($id) => Inertia::render('Beneficiaries/Show', ['id' => $id]));
    Route::get('/beneficiaries/{id}/requirements', fn ($id) => Inertia::render('Requirements/Upload', ['id' => $id]));
    Route::get('/beneficiaries/{id}/assistance/create', fn ($id) => Inertia::render('Monitoring/LogAssistance', ['id' => $id]));
    Route::get('/scan', fn () => Inertia::render('Monitoring/Scan'));
    Route::get('/lookup/{token}', fn ($token) => Inertia::render('Monitoring/Result', ['token' => $token]));
});

// Administrator only
Route::middleware('role:admin')->group(function () {
    Route::get('/admin/reviews', fn () => Inertia::render('Admin/ReviewQueue'));
    Route::get('/admin/reviews/{id}', fn ($id) => Inertia::render('Admin/ReviewShow', ['id' => $id]));
    Route::get('/admin/analytics', fn () => Inertia::render('Admin/Analytics'));
    Route::get('/admin/reports', fn () => Inertia::render('Admin/Reports'));
});
```

**Route order matters.** `/beneficiaries/create` must be listed before `/beneficiaries/{id}`, or Laravel will treat "create" as an id. As a backup, add `->whereNumber('id')` to the `{id}` routes.

### Step 6. Rebuild the Login page as a role picker

On `Auth/Login.jsx`, keep the email and password fields for looks, then add two big buttons. Each one posts to `/demo-login`:

```jsx
import { router } from '@inertiajs/react'
import { ROLE_LABELS } from '../../lib/permissions'

const login = (role) => router.post('/demo-login', { role })

// inside the component
<p className="text-sm text-gray-500">Demo mode: pick a role to continue.</p>
{Object.entries(ROLE_LABELS).map(([role, label]) => (
  <button
    key={role}
    onClick={() => login(role)}
    className="w-full rounded-xl border border-brand-dark py-3 font-semibold text-brand-dark"
  >
    Continue as {label}
  </button>
))}
```

This is also great for your class demo, because you can switch roles in two taps.

### Step 7. Make the bottom tabs depend on the role

In `Layouts/MobileLayout.jsx`, describe the tabs once with their permission, then filter:

```jsx
import { Home, Users, ScanLine, ClipboardCheck, BarChart3 } from 'lucide-react'
import { useAuth } from '../lib/permissions'

const TABS = [
  { label: 'Home',      href: '/',                icon: Home,           permission: null },
  { label: 'People',    href: '/beneficiaries',   icon: Users,          permission: 'beneficiaries.view' },
  { label: 'Scan',      href: '/scan',            icon: ScanLine,       permission: 'monitoring.scan', center: true },
  { label: 'Review',    href: '/admin/reviews',   icon: ClipboardCheck, permission: 'reviews.manage' },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3,      permission: 'analytics.view' },
]

// inside the layout component
const { can } = useAuth()
const visibleTabs = TABS.filter((t) => !t.permission || can(t.permission))
```

Then render `visibleTabs` instead of your fixed list. Keep the raised green circle style for the tab with `center: true`.

Also add to the top bar:
- A small role badge showing `ROLE_LABELS[role]`. Use green for Field Staff and gold for Administrator.
- A **Switch role** or **Log out** button that posts to `/logout`. Remove the "Switch role" wording in the backend phase.

### Step 8. Show a message when access is blocked

The middleware redirects blocked users to Home with a flash message. Show it on the layout:

```jsx
const { flash } = usePage().props
// near the top of the page content
{flash?.error && (
  <div className="mx-4 mt-3 rounded-lg bg-red-50 p-3 text-sm text-danger">
    {flash.error}
  </div>
)}
```

If you already built a `Toast` component, use it here instead.

### Step 9. Hide buttons the role cannot use

Go through each page and wrap admin-only actions in `<Can>`. Pages the role cannot open at all are already blocked by Step 5, so this is only about buttons and sections on pages both roles can open.

| Page | Change |
|------|--------|
| `Dashboard` | Show the **Register** and **Scan QR** buttons to both roles. Add a "Pending review" card for the Administrator only (`reviews.manage`) |
| `Beneficiaries/Show` | Both roles see the profile, QR, documents, and history. Show the **Approve** shortcut, if you have one, to the Administrator only |
| `Admin/ReviewShow` | Nothing to hide. Only the Administrator can open it |
| `Admin/Analytics` | Nothing to hide. The **Export CSV / PDF** button is already admin-only because the page is admin-only |

Field Staff and Administrator share most screens, so very little needs hiding. The main difference is the **Review** and **Analytics** tabs and pages.

### Step 10. Make the Dashboard greeting match the role

Your dashboard shows "Field Staff" as a fixed name. Replace it with the real role name:

```jsx
const { user } = useAuth()
// ...
<p className="text-gray-500">Good day,</p>
<h2 className="text-xl font-bold">{user?.name}</h2>
```

### Step 11. Test every role

Open `http://127.0.0.1:8000/login` and test each role. Then try typing the blocked URLs by hand.

| Test | Field Staff | Administrator |
|------|-------------|---------------|
| Tabs shown | Home, People, Scan | Home, People, Scan, Review, Analytics |
| Open `/beneficiaries/create` | Opens | Opens |
| Open `/scan` | Opens | Opens |
| Open `/admin/reviews` | Redirected to Home with message | Opens |
| Open `/admin/analytics` | Redirected to Home with message | Opens |
| Open `/admin/reports` | Redirected to Home with message | Opens |
| Export button on Analytics | Not reachable | Visible |
| Open any page after Log out | Sent to login | Sent to login |

### Step 12. UI phase done checklist

- [ ] Login page has two role buttons and each one works.
- [ ] Bottom tabs change with the role.
- [ ] Blocked pages redirect to Home with a visible message.
- [ ] Review and Analytics are admin-only.
- [ ] Role badge and log out are visible in the top bar.
- [ ] Every row of the Step 11 table passes.
- [ ] Screenshots of both role views taken for your presentation.

---

## 3. Part 2: Make It Real in the Backend Phase

Do this when you start the database work. Backend-guide.md has the full, current code and takes priority over the snippets here. Because of how we built Part 1, most of it is a small swap.

1. **Add the role to the users table.** In the users migration, add `role` as a string or enum with values `admin` and `staff`. Default to `staff`. This matches the `users` table in SPEC.md.
2. **Seed two accounts**, one per role, with dummy emails and hashed passwords.
3. **Build real login.** Use Laravel's normal `Auth::attempt` with a `POST /login` route. Remove `/demo-login`.
4. **Swap the source of the role.** In `EnsureRole`, change the one line to `$request->user()?->role`.
5. **Swap the shared user.** In `HandleInertiaRequests`, share `$request->user()` (id, name, role only) instead of the session role. Never share the password hash or other private fields.
6. **Keep the React code as is.** `useAuth`, `Can`, and the tab filter already read `auth.user.role`, so they keep working.
7. **Protect the action routes too, not only the pages.** Every POST route needs the same role middleware:
   - `POST /beneficiaries`, `POST /beneficiaries/{id}/requirements`, `POST /assistance`: staff and admin.
   - Verify, reject, mark incomplete, approve: admin only.
   - Report export: admin only.
8. **Add feature tests.** For each role, test one allowed request and one blocked request per group of routes (the Step 11 table is your test list).
9. **Log sensitive actions.** Record who approved a beneficiary and who logged assistance (`approved_by`, `logged_by`). This is already in the SPEC.md data model.

---

## 4. Consistency With the Other Documents

This guide agrees with the rest of the set, so no edits are needed in them.

| Topic | PRD.md | SPEC.md | This guide |
|-------|--------|---------|------------|
| Roles that log in | Field Staff, Administrator | `role` is `admin` or `staff` | Field Staff, Administrator |
| LGU / Auditor | Receives exported reports, no login | Not a user role | Receives reports from the Administrator, no login |
| Beneficiary | Receives a QR, no login | Not a user role | Receives a QR, no login |
| Export report | Administrator | Admin-only routes | Administrator only |
| Admin vs Field Staff | Administrator inherits Field Staff | Rule 10 in Business Rules | Same |

---

## 5. Common Problems

| Problem | Likely cause and fix |
|---------|----------------------|
| `Target class [role] does not exist` | The alias was not registered. Check `bootstrap/app.php` and run `php artisan optimize:clear` |
| Everything redirects to `/login` | The session role is empty. Check that `/demo-login` ran and that the `web` middleware group is active |
| `auth.user` is `undefined` in React | `HandleInertiaRequests` is not registered, or `share` was not updated. Restart `php artisan serve` |
| "create" opens a profile page | `/beneficiaries/{id}` is listed before `/beneficiaries/create`. Reorder or add `->whereNumber('id')` |
| Buttons show for the wrong role | The permission name in `<Can>` has a typo and is not in `PERMISSIONS`. Unknown names hide the button for everyone |
| Role resets on every page | The session is not saving. Check `SESSION_DRIVER` in `.env` (use `file` for now) |
