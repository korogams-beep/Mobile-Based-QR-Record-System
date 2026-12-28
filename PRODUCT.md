# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary — Field Staff / Encoder:** LGU, barangay, or cooperative staff working in the field. They register beneficiaries, photograph required documents, and scan QR codes on distribution day — almost always on a phone, one-handed, possibly outdoors. They are non-technical; most will not have used a bespoke management system before.

**Secondary — Administrator:** Office head or reviewer working at a desk (laptop or desktop) but also occasionally on a phone. They review uploaded documents, approve or reject beneficiaries, view the data analytics dashboard, and export CSV or PDF reports for the LGU/Auditor.

**Tertiary — LGU / Auditor:** Receives exported CSV or PDF reports from the Administrator. No login; works outside the app.

## Product Purpose

Replaces paper folders and spreadsheets for a local livelihood office (programs such as DOLE TUPAD and DSWD SLP). The system registers beneficiaries, tracks required document review, generates a unique QR code per approved beneficiary, verifies eligibility on distribution day, blocks repeat claims, logs assistance releases, and surfaces data analytics for planning and audit. Success means: staff can register and scan without training; administrators catch duplicate payouts before they happen; auditors receive a clean export.

## Positioning

The only livelihood management tool built specifically for LGU field distribution workflows: QR-based eligibility check at the point of distribution that blocks repeat payouts in real time, not days later in a spreadsheet reconciliation.

## Operating Context

- Field Staff work in barangay halls, community centres, and outdoor distribution sites — variable lighting, often one hand busy, noisy environment.
- Administrators work at a desk in an LGU office on a laptop or desktop.
- Both roles need an active internet connection (no offline mode).
- The app is installed on the phone home screen as a PWA; camera access is required over HTTPS.
- Programs in scope: DOLE TUPAD (1 claim/year), DSWD SLP (2 claims/year), Kabuhayan Grant (1 claim/year).

## Capabilities and Constraints

- Frontend phase only (Phase 1): mock data, no real persistence. Backend (database, real auth) is Phase 2.
- Two roles: `staff` and `admin`. Admin inherits all staff permissions plus review, analytics, and export.
- Document types: Valid ID, Barangay Clearance, Application Form. Four statuses: pending, incomplete, verified, rejected.
- Eligibility rule: `approved AND claims_this_year < program.max_claims_per_year`.
- QR token is a random string — never contains personal data.
- No native app; no offline mode; no email/SMS notifications; no DOLE/DSWD system integration; no real cash transfer.
- Sample data only (RA 10173 / Data Privacy Act of 2012).

## Brand Commitments

- **Name:** Livelihood QR
- **Palette (pinned):** brand-900 #4A0E14 · brand-700 #8C1C28 · brand-500 #C13A45 · brand-100 #F6E1E0 · surface #FAF8F6 · ink #1F1A1A · ink-2 #5F5656
- **Semantic colors (pinned):** success #1E7B4F (verified/eligible) · danger #B3261E (rejected/warning) · warning #B45309 (pending/admin accent) · neutral #5F5656 (incomplete)
- **Voice:** plain, direct, non-technical. Written for LGU staff, not developers.
- **Icons:** lucide-react (consistent stroke weight throughout).

## Evidence on Hand

- Full codebase: Laravel + Inertia + React + Tailwind v4 + Vite. All 16 pages built with mock data.
- PRD.md and SPEC.md in `A - Document FILES/`.
- Figma wireframes merged via PR #1.
- Login page redesigned with blurred background photo (two phones scanning a QR code).

## Product Principles

1. **Field-first:** every interaction must work one-handed on a phone in poor light before it is optimised for desktop.
2. **Block before it happens:** the scan result is the only moment that stops a duplicate payout; it must be unambiguous at a glance.
3. **Plain language throughout:** labels, errors, and status names must read to someone who has never used software like this before.
4. **Admin clarity at scale:** the analytics and review screens earn their desktop real estate with density, not decoration.
5. **Sample data only:** the system is built around the commitment that no real personal information is stored.

## Accessibility & Inclusion

WCAG AA minimum. Tap targets ≥ 44px. Labels linked to inputs. `aria-label` on icon buttons. `aria-current` on active nav. Focus rings on keyboard navigation. `prefers-reduced-motion` respected on the login background blur.
