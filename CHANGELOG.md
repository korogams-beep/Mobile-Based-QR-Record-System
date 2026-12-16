# Changelog — UI Color Refinement (this run)

All changes are frontend only. No backend, routes, or mock data were modified.

## resources/css/app.css
- Removed old alias tokens: `--color-brand-dark`, `--color-brand-bright`, `--color-brand-tint`
- Retained `--color-brand` (brand-700 alias used by focus utilities)

## resources/js/Pages/Admin/Reports.jsx
- Repaired file (previous run left it half-edited)
- Replaced all `text-gray-*`, `border-gray-*` with token equivalents
- Replaced `text-brand-dark`, `bg-brand-tint`, `border-brand` aliases
- Added `focus-visible` rings to all interactive toggle buttons

## resources/js/Pages/Admin/AssistanceLog.jsx
- `repeat_claim` badge: `bg-danger text-white` → `bg-danger-bg text-danger`
- Filter chips: `border-gray-200` → `border-border`, `hover:border-brand-bright` → `hover:border-brand-500`
- Body text: `text-gray-500` → `text-ink-2`, `text-gray-300` → `text-ink-3`

## resources/js/Pages/Admin/StaffIndex.jsx
- `disabled` badge: `bg-brand-900 text-white` → `bg-neutral-bg text-neutral`
- `active` badge: hardcoded hex → `bg-success-bg text-success`
- Body text: `text-gray-500`, `text-gray-400`, `text-gray-300` → token equivalents

## resources/js/Pages/Admin/StaffForm.jsx
- Form card border: `border-rose-100` → `border-brand-200`
- Helper text: `text-gray-500` → `text-ink-2`

## resources/js/Pages/Admin/ReviewShow.jsx
- Left-border hack removed from action buttons
- Action buttons now use `bg-success-bg/bg-warning-bg/bg-danger-bg` tint when active
- `border-[#E6DEDA]` → `border-border`, `border-rose-300` → token, `brand-dark` alias removed
- `text-gray-500` → `text-ink-2`

## resources/js/Pages/Admin/ReviewQueue.jsx
- Left-border hack removed from action buttons (same fix as ReviewShow)
- `text-[#B45309]` → `text-warning`, `border-[#E6DEDA]` → `border-border`
- Duplicate `useState` / `useDetailState` import removed; `Button`/`Toast` imports consolidated

## resources/js/Pages/Admin/Analytics.jsx
- StatCard color props: `text-[#1E7B4F]` → `text-success`, `text-[#B45309]` → `text-warning`
- Filter panel: `border-[#E6DEDA]` → `border-border`, drag handle → `bg-border`
- Filter button: `border-[#E6DEDA]` → `border-border`
- Added `focus-visible` rings to filter chip buttons

## resources/js/Pages/Monitoring/Result.jsx
- Eligibility banner: all hardcoded hex → `bg-success-bg`, `text-success`, `bg-danger-bg`, `text-danger`, `border-brand-200`
- Claims counter: `text-[#1E7B4F]` → `text-success`
- Profile card border: `border-[#E6DEDA]` → `border-border`

## resources/js/Pages/Monitoring/LogAssistance.jsx
- Form card border: `border-rose-100` → `border-brand-200`
- Body text: `text-gray-500` → `text-ink-2`, beneficiary name `text-brand-dark` → `text-ink`

## resources/js/Pages/Beneficiaries/Create.jsx
- Form card border: `border-rose-100` → `border-brand-200`

## resources/js/Pages/Requirements/Upload.jsx
- Body text: `text-gray-500` → `text-ink-2`, beneficiary name `text-brand-dark` → `text-ink`

## resources/js/Pages/Auth/Login.jsx
- Input borders: `border-gray-300` → `border-border`, `hover:border-brand-bright` → `hover:border-brand-500`
- Password toggle icon: `text-gray-400` → `text-ink-3`, hover `text-brand-dark` → `text-ink`
- Admin demo button icon badge: `bg-gold/20 text-gold` → `bg-brand-100 text-brand-700`
- Credential error banner: `bg-[#FBE7E5] border-[#E8C3C3]` → `bg-danger-bg border-brand-200`

## resources/js/Pages/Dashboard.jsx
- StatCard color props: `text-[#1E7B4F]` → `text-success`, `text-[#B45309]` → `text-warning`
- Needs-attention icon: `text-[#B45309]` → `text-warning`
- Document status inline span: `text-[#B45309]` → `text-warning`
- Avatar background in needs-attention: `bg-brand-900` → `bg-brand-700`
- Staff accounts card border: `border-[#E6DEDA]` → `border-border`

## resources/js/Components/charts/BarChartCard.jsx
- Axis tick color: `#6B7280` (cool gray) → `#5F5656` (ink-2 warm)
- Label list color: same
- Tooltip border: hardcoded hex → `border-border` class
- Tooltip text: `text-brand-dark` → `text-ink`, `text-brand` → `text-brand-700`
- Empty state: `text-gray-500` → `text-ink-2`

## resources/js/Components/charts/LineChartCard.jsx
- Axis tick color: `#6B7280` → `#5F5656`
- CartesianGrid stroke: `#f5f0f0` → `#F6E1E0` (brand-100)
- Tooltip border: hardcoded hex → `border-border` class
- Tooltip text: `text-brand-dark` → `text-ink`, `text-brand` → `text-brand-700`
- Empty state: `text-gray-500` → `text-ink-2`

## resources/js/Components/charts/PieChartCard.jsx
- Legend text: `text-gray-600` → `text-ink-2`
- Tooltip border: hardcoded hex → `border-border` class
- Tooltip text: `text-brand-dark` → `text-ink`, `text-brand` → `text-brand-700`
- Empty state: `text-gray-500` → `text-ink-2`

## resources/js/Layouts/MobileLayout.jsx
- Flash error banner: `bg-[#FBE7E5] border-[#E8C3C3]` → `bg-danger-bg border-brand-200`
- Flash success banner: `bg-[#E6F2EB] border-[#1E7B4F]/20` → `bg-success-bg border-success/20`
