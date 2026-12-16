# Design Review — Livelihood QR (Post-login screens)

Polish pass + AI slop removal. Frontend only, mock data. Login page not in scope.

---

## Issues found and fixed

| # | Severity | Where | What was wrong | Fix applied |
|---|----------|-------|----------------|-------------|
| 1 | High | `Button.jsx` | `transition-colors` had no `duration`; pressed states lacked `active:` on hover colours | Added `duration-150` to all transitions; `active:scale-[0.97]` kept but gated by global `prefers-reduced-motion` rule in CSS |
| 2 | High | `app.css` | No global `prefers-reduced-motion` rule; `active:scale` on Button would still animate | Added `* { transition-duration: 0.01ms !important }` block under `prefers-reduced-motion: reduce` |
| 3 | High | `MobileLayout.jsx` | Role badge used `text-[10px]` — fails WCAG AA (too small to read and contrast fails on crimson) | Changed to `text-xs` (12px) throughout |
| 4 | High | `StatCard.jsx` | Label used `uppercase tracking-wide` — generic AI dashboard tell | Removed uppercase; plain `text-xs font-medium text-gray-500` |
| 5 | High | `Dashboard.jsx` | Section headers ("Quick actions", "Recent") used `uppercase tracking-wide` — same AI tell | Changed to plain `text-sm font-semibold text-brand-dark` |
| 6 | High | `Dashboard.jsx` | "Needs attention" header used `uppercase tracking-wide` and `font-semibold text-brand-dark` — both tells present | Removed uppercase; count moved to `ml-auto` span |
| 7 | High | `charts/BarChartCard.jsx` | Bars alternated two colours by index (decorative, not data-driven) | Single colour `#9B1C23`; removed Cell loop; custom tooltip with rounded card style |
| 8 | High | `charts/*.jsx` | Empty states used `text-xs text-gray-400` — fails WCAG AA contrast on white | Changed to `text-sm text-gray-500` |
| 9 | Medium | `BeneficiaryCard.jsx` | No hover state — card didn't respond on desktop | Added `hover:border-brand-bright`; added `aria-label` for screen readers |
| 10 | Medium | `BeneficiaryCard.jsx` | `<Link>` wrapping `<Card>` with no focus ring on the outer element | Added `focus-visible:ring-2` on the Link itself |
| 11 | Medium | `QrCard.jsx` | "Save QR Code" used `hover:underline` link style — inconsistent with Button system | Replaced with `<Button variant="ghost" size="sm">` |
| 12 | Medium | `Toast.jsx` | Fixed at `bottom-24` on desktop (no bottom tab bar) — floated awkwardly mid-screen | Now `bottom-24 lg:bottom-6`; added `role="status" aria-live="polite"` |
| 13 | Medium | `Toast.jsx` | Toast max-width `max-w-xs` could overflow at 360px | Changed to `max-w-sm w-[calc(100vw-2rem)]` |
| 14 | Medium | `StaffForm.jsx` | Form used `p-4` without centered card — inconsistent with Register, LogAssistance, Create patterns | Wrapped in centered `max-w-xl` card; added spinner+disabled on save; improved cancel/submit button layout |
| 15 | Medium | `StaffForm.jsx` | Submit/cancel buttons were stacked full-width, cancel was `size="sm"` — inconsistent | Side-by-side on md+; both `size="md"` |
| 16 | Medium | `StaffIndex.jsx` | `text-[15px]` raw value outside type scale | Changed to `text-sm` |
| 17 | Medium | `StaffIndex.jsx` | No empty state | Added empty state card with icon |
| 18 | Medium | `AssistanceLog.jsx` | `text-[15px]` for beneficiary name | Changed to `text-sm` |
| 19 | Medium | `AssistanceLog.jsx` | Hardcoded "December 2026" summary string | Replaced with computed released/blocked counts |
| 20 | Medium | `AssistanceLog.jsx` | No empty state when filter matches zero entries | Added empty state card |
| 21 | Medium | `charts/BarChartCard.jsx` | No custom tooltip — browser default tooltip style clashed with app | Custom tooltip with `border-rose-100 rounded-xl` card |
| 22 | Medium | `charts/LineChartCard.jsx` | Same | Custom tooltip |
| 23 | Medium | `charts/PieChartCard.jsx` | Same | Custom tooltip |
| 24 | Medium | `BeneficiaryShow.jsx` | Profile fields used `<span>` for label+value — no semantic structure | Changed to `<dl>/<dd>` for assistive tech |
| 25 | Medium | `BeneficiaryShow.jsx` | Assistance amounts used `text-brand-bright` — slightly off-brand for data | Changed to `text-brand-dark tabular-nums` |
| 26 | Low | `StatCard.jsx` | Numbers not tabular — digits shifted when values had different widths | Added `tabular-nums` |
| 27 | Low | `Card.jsx` | Shadow was Tailwind preset `shadow-sm` (a shorthand that ships as `0 1px 2px`) — no offset visible | Replaced with explicit `shadow-[0_1px_3px_0_rgb(0_0_0/0.06)]` (1px Y-offset, 3px blur, 6% opacity) |
| 28 | Low | `MobileLayout.jsx` | Nav links and drawer links used `transition-colors` without `duration` | Added `duration-150` |
| 29 | Low | `Dashboard.jsx` | "View all" link had no hover state | Added `hover:text-brand-dark transition-colors duration-150` |
| 30 | Low | `BeneficiaryShow.jsx` | `<h3>` section headers for Documents and Assistance used `font-semibold text-brand-dark` same weight as card labels | Replaced with `<p>` `text-sm font-semibold` to avoid implicit h3 semantics for non-heading content |

---

## What was NOT changed (intentional)

- Login page (out of scope)
- Routes, permissions, mock data shape
- Beneficiaries/Index, Create, Requirements/Upload, Scan, Result, LogAssistance, Analytics, Reports, ReviewQueue, ReviewShow — these were already polished in previous sessions and had no remaining slop to remove
- Color palette, theme tokens, crimson brand identity

---

## Remaining issues for later

- `autoFocus={window.matchMedia(...)}` in Login.jsx may throw on SSR (out of scope here — Login not in scope)
- Charts have no keyboard/tab access to individual data points (Recharts limitation without extra work)
- Review Queue desktop panel resets `docStatuses` when switching between beneficiaries — stateful in memory only, acceptable for demo phase
- `no-scrollbar` utility was previously defined inline per file; now moved into `app.css` as a single definition
