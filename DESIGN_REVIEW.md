# Design Review

## What looked generic before

- Status badges used solid dark fills (`bg-brand-900 text-white`, `bg-danger text-white`) for warning and disabled states — the same visual weight as a primary action button, making severity unreadable at a glance.
- Document review action buttons used a one-sided left-border tint to indicate active state. The craft-floor rule prohibits this ("a bar down one side of a rounded box") — it reads as incomplete rather than intentional.
- Color values were scattered as hardcoded hex (`#1E7B4F`, `#B45309`, `#E6F2EB`, `#E6DEDA`) throughout pages instead of token names, making the system fragile to future changes.
- Three old alias tokens (`brand-dark`, `brand-tint`, `brand-bright`) were still used in several files after the token rename, keeping dead definitions alive in app.css.
- Chart axis ticks and legend text used `text-gray-600` (a Tailwind built-in cool gray) instead of the warm `text-ink-2` token, so charts read slightly cooler than the rest of the UI.

## What Impeccable found

- `impeccable detect --json --changed` returned no findings after all files were written (empty array `[]`).
- Polish pass: the main actionable findings were the left-border hack in ReviewShow and ReviewQueue, hardcoded hex in the eligibility banner in Result.jsx, and StatCard color props using raw hex in Dashboard and Analytics.

## What changed in this run

### Color token cleanup (all JS files)
- Replaced all `text-gray-*`, `border-gray-*`, `bg-gray-*` with warm token equivalents: `text-ink-2`, `text-ink-3`, `border-border`, `bg-surface`.
- Replaced `border-rose-100` with `border-brand-200` (consistent warm-red border for form cards).
- Replaced `text-brand-dark`, `bg-brand-tint` with `text-ink` / `bg-brand-50`.
- Replaced all hardcoded status hex (`#1E7B4F`, `#E6F2EB`, `#B45309`, `#FBEFD9`, `#FBE7E5`, `#E8C3C3`) with `text-success`, `bg-success-bg`, `text-warning`, `bg-warning-bg`, `text-danger`, `bg-danger-bg`.
- Replaced `bg-gold/20 text-gold` with `bg-brand-100 text-brand-700` on the Admin demo button in Login.

### Status badge correctness
- `AssistanceLog`: `repeat_claim` badge changed from `bg-danger text-white` → `bg-danger-bg text-danger` (soft, never solid).
- `StaffIndex`: `disabled` badge changed from `bg-brand-900 text-white` → `bg-neutral-bg text-neutral`.

### Left-border hack removal
- `ReviewShow` and `ReviewQueue`: document action buttons (Verify / Incomplete / Reject) now use full tinted backgrounds (`bg-success-bg`, `bg-warning-bg`, `bg-danger-bg`) with matching border and text color when active, and a soft hover tint when inactive. Craft-floor compliant.

### app.css alias cleanup
- Removed `--color-brand-dark`, `--color-brand-bright`, `--color-brand-tint` (all three were confirmed unused in JS before removal).
- Kept `--color-brand: #8C1C28` (single alias that maps to brand-700, used by some utility classes).

### MobileLayout
- Flash banners updated from hardcoded hex to `bg-danger-bg`/`bg-success-bg` token classes.

### Charts
- Axis ticks, label lists, and legend text changed from `#6B7280` (cool gray) to `#5F5656` (ink-2 token value) for warm consistency.
- Tooltip borders changed from hardcoded `[#E6DEDA]` to `border-border` token class.
- Empty-state text changed from `text-gray-500` to `text-ink-2`.
- CartesianGrid stroke in LineChartCard changed from `#f5f0f0` to `#F6E1E0` (brand-100 token value).

## What is left for later

- Code splitting: the main JS bundle is 1.6 MB. Consider lazy-loading the chart library and Admin pages via `React.lazy` / dynamic imports when you have a production backend.
- `vite.config.js`: the `__dirname` warning can be silenced by switching to `import.meta.dirname` (non-breaking; low priority).
- DESIGN.md: a formal design system document does not exist yet. Running `impeccable document` after the first real production deployment would capture the token system and component patterns as a living reference.
- Dark mode: the token system is ready (all values are semantic), but no dark-mode CSS layer has been authored yet.
- Motion: no page transitions or micro-interactions beyond `transition-colors`. Adding purposeful enter/exit motion on the scan result banner and the filter sheet would improve perceived responsiveness on mobile.
