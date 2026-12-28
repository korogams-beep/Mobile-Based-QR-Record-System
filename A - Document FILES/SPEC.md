# SPEC: Technical Specification

**Project:** Mobile-Based Record Management System with QR Code and Data Analysis
**Companion doc:** PRD.md
**Status:** Draft v1.1 (matches the built screens)

This spec says how we build what the PRD describes. The frontend is built first with dummy data. The backend follows.

---

## 1. Tech Stack

The Activity Diagram labels the System lane as "Laravel + React + Inertia", so we follow that.

| Layer | Choice | Why |
|-------|--------|-----|
| Backend | Laravel 13 (PHP 8.4.1+) | Routing, auth, validation, database in one place |
| Bridge | Inertia.js | Lets Laravel send pages straight to React with no separate API |
| Frontend | React (plain JavaScript, `.jsx` files) | Matches the Inertia setup and our JavaScript requirement |
| Styling | Tailwind CSS | Fast mobile-first layouts |
| Delivery | Mobile-first web app, installable as a PWA | Works on any phone with no app store. Decided by the group |
| Build tool | Vite | Comes with Laravel |
| Database | SQLite (default) | Zero-config, ships with PHP, works for a single-office pilot. Switch to MySQL only if a rubric or host requires it |
| Charts | Recharts | Simple React charts |
| QR display | `qrcode.react` | Draws a QR from a token |
| QR scanning | `html5-qrcode` | Reads QR through the phone camera in the browser |
| Icons | `lucide-react` | Light icon set |
| PDF export | `barryvdh/laravel-dompdf` (backend phase) | Makes PDF reports |
| CSV export | Laravel streamed response (backend phase) | No extra package needed |

## 2. How Inertia Works Here (core idea)

Inertia removes the need for a separate API. A Laravel route returns `Inertia::render('PageName', $props)`. Inertia sends those props to a React page component. Links and forms use Inertia, so page changes feel like a single-page app without writing fetch calls.

```
Phone browser  ->  Laravel route  ->  Inertia::render('Scan/Index', props)  ->  React page shows props
```

## 3. Architecture

```
[ Phone (browser or installed PWA) ]
        |  HTTPS
[ Laravel + Inertia middleware ]
        |-- Controllers (Auth, Beneficiary, Requirement, Review, Monitoring, Analytics)
        |-- Services (QR token, Eligibility, Analytics)
        |-- Eloquent models
[ SQLite ]
```

The Sequence Diagram objects map like this:

| Diagram object | Real piece |
|----------------|-----------|
| `:MobileUI` (boundary) | React pages and components |
| `:MonitoringCtrl` (control) | `MonitoringController` |
| `:Database` (entity) | Eloquent models and SQLite |
| `:AnalyticsSvc` (control) | `AnalyticsService` |

## 4. Folder Structure

```
resources/
  css/app.css
  js/
    app.jsx                  Inertia entry
    Pages/
      Auth/Login.jsx
      Dashboard.jsx
      Beneficiaries/
        Index.jsx            list and search
        Create.jsx           register form
        Show.jsx             profile and QR
      Requirements/
        Upload.jsx           upload or capture documents
      Monitoring/
        Scan.jsx             camera scanner
        Result.jsx           eligible or warning
        LogAssistance.jsx    assistance form
      Admin/
        ReviewQueue.jsx
        ReviewShow.jsx
        Analytics.jsx
        Reports.jsx
    Layouts/
      MobileLayout.jsx       top bar and bottom tabs
    Components/
      ui/                    Button, Input, Select, Card, Badge, Modal, Toast
      StatusBadge.jsx
      BeneficiaryCard.jsx
      DocumentTile.jsx
      QrCard.jsx
      QrScanner.jsx
      StatCard.jsx
      charts/                BarChartCard, PieChartCard, LineChartCard
    data/mock.js             dummy data (frontend phase only)
  views/app.blade.php        Inertia root template
```

## 5. Routes and Pages

### 5.1 Page routes (Inertia)

| Method | URL | Page component | Role | Use case |
|--------|-----|----------------|------|----------|
| GET | `/login` | `Auth/Login` | Guest | Authenticate User |
| GET | `/` | `Dashboard` | Staff, Admin | Home |
| GET | `/beneficiaries` | `Beneficiaries/Index` | Staff, Admin | List |
| GET | `/beneficiaries/create` | `Beneficiaries/Create` | Staff, Admin | Register Beneficiary |
| GET | `/beneficiaries/{id}` | `Beneficiaries/Show` | Staff, Admin | Profile and QR |
| GET | `/beneficiaries/{id}/requirements` | `Requirements/Upload` | Staff, Admin | Upload Requirements |
| GET | `/scan` | `Monitoring/Scan` | Staff, Admin | Scan QR Code |
| GET | `/lookup/{token}` | `Monitoring/Result` | Staff, Admin | Verify and Check History |
| GET | `/beneficiaries/{id}/assistance/create` | `Monitoring/LogAssistance` | Staff, Admin | Log Assistance Release |
| GET | `/admin/reviews` | `Admin/ReviewQueue` | Admin | Verify or Reject Docs |
| GET | `/admin/reviews/{id}` | `Admin/ReviewShow` | Admin | Review one beneficiary |
| GET | `/admin/analytics` | `Admin/Analytics` | Admin | View Data Analysis |
| GET | `/admin/reports` | `Admin/Reports` | Admin | Export CSV or PDF |
| GET | `/admin/assistance` | `Admin/AssistanceLog` | Admin | Releases and blocked scans |
| GET | `/admin/staff` | `Admin/StaffIndex` | Admin | Staff accounts |
| GET | `/admin/staff/create`, `/admin/staff/{id}/edit` | `Admin/StaffForm` | Admin | Add or edit account |
| GET | `/password` | `Auth/ChangePassword` | Staff, Admin | First-login password change |

### 5.2 Action routes (backend phase)

| Method | URL | Purpose |
|--------|-----|---------|
| POST | `/login`, `/logout` | Sign in and out |
| POST | `/beneficiaries` | Save new beneficiary as Pending |
| POST | `/beneficiaries/{id}/requirements` | Save uploaded document |
| POST | `/admin/requirements/{id}/verify` | Mark Verified |
| POST | `/admin/requirements/{id}/incomplete` | Mark Incomplete with remarks |
| POST | `/admin/requirements/{id}/reject` | Mark Rejected with remarks |
| POST | `/admin/beneficiaries/{id}/approve` | Approve and generate QR token |
| POST | `/assistance` | Log assistance (matches `POST /assistance` in the Sequence Diagram) |
| GET | `/admin/reports/export?type=...&format=csv\|pdf` | Download report |
| POST | `/password` | Save new password |
| POST, PUT | `/admin/staff`, `/admin/staff/{id}` | Create or update account |
| GET | `/requirements/{id}/file` | View an uploaded document (logged in only) |

## 6. Page Props (what each page expects)

These shapes are the contract between frontend and backend. In the frontend phase the same shapes come from `mock.js`.

```js
// Beneficiary
{
  id, full_name, birthdate, sex, barangay, contact_number,
  program, livelihood_type,
  status,            // 'pending' | 'approved' | 'rejected'
  qr_token,          // null until approved
  requirements: [ { id, type, file_url, status, remarks } ],
  assistance_logs: [ { id, program, date, type, amount } ],
  claims_this_year   // number
}

// Scan result (Result.jsx)
{
  beneficiary: { ...as above },
  eligibility: { eligible: true | false, reason: null | 'unverified_requirements' | 'repeat_claim' }
}

// Analytics page
{
  totals: { beneficiaries, approved, pending, assistance_amount },
  per_barangay: [ { name, count } ],
  per_program: [ { name, count } ],
  requirement_status: [ { status, count } ],
  trend: [ { month, amount } ]
}
```

## 7. Data Model (backend phase)

**users**
`id, name, email, password, role ('admin' | 'staff'), status ('active' | 'disabled'), must_change_password, timestamps`

**beneficiaries**
`id, full_name, birthdate, sex, barangay_id, contact_number, program_id, livelihood_type, status ('pending' | 'approved' | 'rejected'), qr_token (unique, nullable), encoded_by (user id), approved_by (user id, nullable), approved_at, timestamps`

**requirements**
`id, beneficiary_id, type ('valid_id' | 'barangay_clearance' | 'application_form'), file_path, status ('pending' | 'incomplete' | 'verified' | 'rejected'), remarks, reviewed_by, reviewed_at, timestamps`

**assistance_logs**
`id, beneficiary_id, program_id, released_on, type, amount, logged_by, timestamps`

**blocked_scans**
`id, beneficiary_id, user_id, reason, timestamps`

**programs**
`id, name, max_claims_per_year`

**barangays**
`id, name`

Relationships: a beneficiary has many requirements and many assistance logs. A beneficiary belongs to a program and a barangay.

Unique rule: no two beneficiaries with the same `full_name` and `birthdate`.

## 8. Business Rules

1. **New record status.** Every new beneficiary starts as `pending`.
2. **Document statuses.** Four values: `pending` (waiting for review), `incomplete` (missing or unreadable, staff fixes it), `verified` (accepted), `rejected` (wrong or invalid). Replacing a document sets it back to `pending`.
3. **Approval.** A beneficiary can be approved only when every required document is `verified`. Approval sets `status = approved` and creates `qr_token`.
4. **Incomplete.** If an admin marks a document `incomplete`, the beneficiary stays `pending` and Field Staff sees a notice to fix it.
5. **Rejection.** If an admin rejects a document, the beneficiary becomes `rejected` and Field Staff sees a notice. Staff can re-submit documents, which sets the record back to `pending`.
6. **QR token.** A long random string (for example a UUID). It never contains a name, ID number, or sequential number.
7. **Eligibility** (from the Sequence Diagram guard):
   `eligible = (status == 'approved') AND (claims_this_year < program.max_claims_per_year)`
8. **Warning reasons.** If not eligible, the reason is `unverified_requirements` or `repeat_claim`.
9. **Logging.** Assistance can only be logged when eligible. After saving, analytics totals refresh.
10. **Roles.** Admin has every Field Staff permission plus review, analytics, and export.

## 9. Key Flow: Scan and Log (from the Sequence Diagram)

| Step | Action |
|------|--------|
| 1 | Staff scans the QR. `scanQRCode(token)` |
| 2 | Browser goes to `GET /lookup/{token}` |
| 3 | Controller finds the profile, documents, and logs |
| 4 | Database returns profile, docs, logs |
| 5 | Controller runs `verifyEligibility()` |
| 6 | Page renders `Monitoring/Result` with props |
| **alt: eligible** | |
| 7 | Staff taps submit assistance |
| 8 | `POST /assistance` |
| 9 | Controller runs `insertAssistanceLog()` |
| 10 | Database returns the saved record |
| 11 | Controller calls `AnalyticsService.refreshMetrics()` |
| 12 | Analytics returns updated totals |
| 13 | Redirect back with flash message "Saved" |
| **else: not eligible** | |
| 14 | Page shows the warning |

## 10. Mobile Design Rules

- We ship as a PWA. Needs `public/manifest.json` (standalone display, theme color, 192px and 512px icons) linked from `app.blade.php`.
- Camera features need HTTPS (`localhost` is allowed for development).
- Design at 360px wide first, then widen.
- On large screens, center the app in a phone-width column (`max-w-md`).
- Minimum tap target is 44px.
- Bottom tab bar for main navigation (Home, Beneficiaries, Scan, and for admins Review and Analytics).
- Respect phone safe areas (`env(safe-area-inset-*)`).
- Inputs use the right keyboard type (`tel` for contact number, `date` for birthdate).
- Status is shown with a label and an icon, not color alone.

### Visual tokens (from `resources/css/app.css`)

| Token | Value | Use |
|-------|-------|-----|
| `brand-900` | `#4A0E14` | Top bar, sidebar background |
| `brand-700` | `#8C1C28` | Primary buttons, links, active states |
| `brand-500` | `#C13A45` | Small accents, chart highlights |
| `brand-100` | `#F6E1E0` | Selected rows, subtle highlights |
| `surface` | `#FAF8F6` | Page background |
| `border` | `#E6DEDA` | Default borders |
| `ink` | `#1F1A1A` | Primary text |
| `ink-2` | `#5F5656` | Secondary text |
| `ink-3` | `#9A908C` | Placeholder / disabled text |
| `success` | `#1E7B4F` | Verified, eligible, approved |
| `success-bg` | `#E6F2EB` | Success tint background |
| `warning` | `#B45309` | Pending, admin accent |
| `warning-bg` | `#FBEFD9` | Warning tint background |
| `danger` | `#B3261E` | Rejected, repeat-claim warning |
| `danger-bg` | `#FBE7E5` | Danger tint background |
| `neutral` | `#5F5656` | Incomplete state |
| `neutral-bg` | `#EEEAE7` | Neutral tint background |

## 11. Validation Rules

| Field | Rule |
|-------|------|
| full_name | required, max 120 |
| birthdate | required, date, in the past |
| sex | required, one of Male, Female |
| barangay | required, must exist |
| contact_number | required, PH mobile format (`09XXXXXXXXX`) |
| program | required, must exist |
| livelihood_type | required |
| document file | image or PDF, max 5 MB |
| assistance amount | required, number, greater than 0 |
| assistance date | required, not in the future |

## 12. Security and Privacy

- Passwords hashed (Laravel default).
- Role middleware on every admin route.
- CSRF protection on every form (Inertia handles this).
- Uploaded documents stored on a private disk and served only to logged-in users.
- QR token is random and carries no personal data.
- Only dummy data in the pilot (RA 10173).
- Rate-limit the login and lookup routes.

## 13. Analytics and Export

| Chart | Query idea |
|-------|-----------|
| Beneficiaries per barangay | group beneficiaries by barangay, count |
| Program breakdown | group by program, count |
| Requirement completion | group requirements by status, count |
| Assistance trend | group assistance logs by month, sum amount |

CSV and PDF export reuse the same data and include a header with date generated.

## 14. Testing

| Type | What |
|------|------|
| Feature tests (Laravel) | Role access, registration, approval, eligibility rule, logging |
| Manual device tests | Android Chrome and iPhone Safari for camera and layout |
| Test data | Seeder with sample barangays, programs, and dummy beneficiaries, including one repeat-claim case |

## 15. Acceptance Criteria by Phase

### Phase 1: Frontend (current)
- Every page in section 5.1 exists and opens through Inertia.
- All pages use mock data in the shapes of section 6.
- Layout works at 360px wide and looks fine on desktop in a phone column.
- Scan page shows a camera preview or a "Simulate scan" button that goes to the Result page.
- Result page shows both the Eligible and Warning states.
- Buttons and forms do not save anything. They may show a fake success message.
- `manifest.json` and icons are in place, and the app can be added to a phone home screen.
- No console errors.

### Phase 2: Backend
- Login works with two roles.
- Registration saves to SQLite and starts as Pending.
- Uploads save and show on the profile.
- Admin can verify, reject, and approve. Approval creates the QR token.
- Lookup by token returns the right profile.
- Eligibility rule works, and assistance logging is blocked for ineligible people.

### Phase 3: Analytics and Reports
- All four charts use real data.
- CSV and PDF downloads open correctly.

### Phase 4: Polish
- Service worker added for caching static files (pages still need internet).
- Feature tests pass.
- Pilot run with sample data completed.
