# PRD: Mobile-Based Record Management System with QR Code and Data Analysis

**Group:** SEB-6 (Area: Livelihood)
**Group Leader:** Cansoncillo, Zyrel James B.
**Lead Programmer:** Gamalo, Brent Harold R.
**Course:** Software Engineering 1, College of Computing Studies, University of Cabuyao
**Status:** Draft v1.1 (adds Staff Accounts and Assistance Log)
**Sources:** Concept Paper, Use Case Diagram (Fig. 1), Activity Diagram (Fig. 2), Sequence Diagram (Fig. 3)

---

## 1. Overview

We are building a mobile-first web app that helps a local livelihood office register beneficiaries, check their required documents, issue a unique QR code to each approved beneficiary, and scan that QR code on distribution day to see their history and stop repeat claims. The app also turns the recorded data into charts and exportable reports.

In plain terms: it replaces paper folders and scattered spreadsheets with one phone-friendly system.

**Delivery decision:** we deliver it as a mobile-first web app that staff can install on their phone home screen (a PWA). We are not building a native Android or iOS app.

## 2. Problem

Local livelihood offices (programs like DOLE TUPAD and DSWD SLP) still rely on paper and spreadsheets. This causes four problems:

1. Registration is slow, and it is hard to tell if someone is already listed or already received help.
2. Required documents (valid IDs, barangay clearances, application forms) get lost or stay unchecked.
3. Field staff cannot see a person's past assistance quickly during a distribution.
4. Offices have no easy charts or summaries to decide where to allocate resources.

COA has flagged duplicate payouts before (887 TUPAD beneficiaries paid more than once, about PHP 4.9 million). Preventing repeat claims is the strongest reason for this project.

## 3. Goals and Non-Goals

### Goals

| # | Goal | Maps to Objective |
|---|------|-------------------|
| G1 | Register a beneficiary from a phone and auto-generate a unique QR code | Objective 1 |
| G2 | Upload or photograph required documents and track review status | Objective 2 |
| G3 | Scan a QR code to see profile, eligibility, and assistance history, then log new assistance | Objective 3 |
| G4 | Show charts and export CSV or PDF reports | Objective 4 |
| G5 | Warn staff when a repeat claim is detected | Problem 1 and 3 |

### Non-Goals (from the Limitations)

- No live links to DOLE TIMS, DSWD systems, or PhilSys.
- No cash transfer, payroll, or online payment. We only log assistance.
- No native app (no APK and no app store release).
- No nationwide scale. One local livelihood office or municipality.
- No real personal data. Sample data only, to follow the Data Privacy Act of 2012 (RA 10173).
- No offline mode. An internet connection is required.

## 4. Users and Roles

| Role | Who they are | What they can do |
|------|--------------|------------------|
| **Field Staff / Encoder** | LGU, barangay, or cooperative staff working in the field | Log in, register beneficiaries, upload requirements, scan QR, check assistance history, log assistance |
| **Administrator** | Office head or reviewer. Also does everything Field Staff can (actor generalization in the Use Case Diagram) | Verify or reject documents, approve beneficiaries, view analytics, export reports |
| **Beneficiary** | A person receiving livelihood help | Does not log in. Receives a QR code that identifies them |
| **LGU / Auditor** | Government or audit reader | Receives exported CSV or PDF reports. No login in this version |

## 5. Features and User Stories

Each feature lists acceptance criteria so we know when it is done.

### F1. Authenticate User
*As a user, I log in so I only see what my role allows.*
- Login with email and password.
- Disabled accounts cannot log in. New staff change their temporary password at first login.
- Two roles: Administrator and Field Staff / Encoder.
- Admin-only pages are blocked for Field Staff.
- Logout is always reachable.

### F2. Register Beneficiary (includes Generate Unique QR)
*As Field Staff, I register a beneficiary on my phone.*
- Required fields: full name, birthdate, sex, barangay, contact number, program, livelihood type.
- New record starts as **Pending** (see the Activity Diagram).
- On approval, the system generates one unique QR code for that person.
- The QR can be viewed, saved as an image, and printed.
- The same person cannot be registered twice (duplicate warning on name plus birthdate).

### F3. Upload Requirements
*As Field Staff, I take or attach photos of the required documents.*
- Document types: valid ID, barangay clearance, application form.
- Can use the phone camera or pick a file.
- Each document has one of four statuses:
  - **Pending:** uploaded and waiting for review.
  - **Incomplete:** something is missing or unreadable (blurry photo, missing page). Staff adds or replaces it.
  - **Verified:** checked and accepted.
  - **Rejected:** checked and not accepted (wrong or invalid document).
- Rejected documents show the reviewer's remarks and let staff re-submit.

### F4. Verify / Reject Documents (includes Approve Beneficiary)
*As an Administrator, I review documents and decide.*
- A review queue lists beneficiaries with pending documents.
- Admin can mark each document Verified, Incomplete, or Rejected, with remarks.
- If all documents are valid, admin approves the beneficiary and the QR is generated.
- **Incomplete** means staff fixes or adds the document. **Rejected** means it was the wrong or invalid document.
- If any are invalid, Field Staff is notified so they can re-submit.

### F5. Scan QR Code and Verify (includes Check Assistance History)
*As Field Staff, I scan a QR on distribution day.*
- Opens the phone camera and reads the QR.
- Shows the profile, approval status, document status, and full assistance history.
- Clear result states: **Eligible** (green) or **Warning** (red).

### F6. Flag Repeat Availment (extends Scan)
*As Field Staff, I am warned if this person should not receive help again.*
- Rule from the Sequence Diagram: eligible only if status is Approved **and** claims this year are below the maximum allowed.
- Otherwise show a warning with the reason (unverified requirements or repeat claim detected) and block logging.

### F7. Log Assistance Release
*As Field Staff, I record what was given.*
- Fields: program, date, type of assistance, amount.
- Only available when the beneficiary is eligible.
- On save, show a "Saved" message and refresh the analytics totals.

### F8. View Data Analysis
*As an Administrator, I see summaries that help me plan.*
- Charts: beneficiaries per barangay, program breakdown, requirement completion status, assistance trends over time.
- Summary cards for total beneficiaries, approved, pending, and total assistance given.

### F9. Export CSV / PDF Report (extends View Data Analysis)
*As an Administrator, I export reports for the LGU or Auditor.*
- Export the current report as CSV or PDF.

### F10. Manage Staff Accounts
*As an Administrator, I control who can use the system.*
- Add and edit accounts, set the role, and disable or re-enable them.
- An administrator cannot disable or demote their own account.

### F11. View Assistance Log
*As an Administrator, I see releases and blocked scans.*
- Lists each release and each blocked scan, with who did it and when.
- Filter by All, Released, or Repeat claim.

## 6. Main User Flow

Taken from the Activity Diagram (lanes: Field Staff, System, Administrator).

1. Field Staff encodes the beneficiary and uploads documents.
2. System validates and saves a **Pending** record.
3. Administrator reviews the uploaded requirements.
4. **If invalid:** System marks it Rejected and notifies Field Staff. Staff re-submits correct documents and the loop repeats.
5. **If valid:** System approves the profile and generates the QR ID.
6. On distribution day, Field Staff scans the QR code.
7. System fetches the profile and checks prior claims.
8. **If repeat claim:** a warning is shown and the flow ends.
9. **If eligible:** System logs the assistance and refreshes analytics.
10. Administrator views charts and exports CSV or PDF.

## 7. Non-Functional Requirements

| Area | Requirement |
|------|-------------|
| Mobile-first | Every screen works on a phone (about 360px wide) with large tap targets |
| Installable | Can be added to the phone home screen and opens full screen like an app (PWA) |
| Camera | QR scanning and document capture use the phone camera |
| Speed | Scan result appears in under 3 seconds on a normal connection |
| Security | Role-based access, hashed passwords, QR holds a random token and not personal data |
| Privacy | Sample data only. No real personal information (RA 10173) |
| Connectivity | Needs internet to sync and show analytics |
| Usability | A new staff member can register a beneficiary after a short walkthrough |
| Accessibility | Readable text size, strong color contrast, status shown by label and not by color alone |

## 8. Success Metrics

For a pilot with sample data:
- Registering a beneficiary takes under 2 minutes.
- Scan to result takes under 3 seconds.
- 100 percent of repeat-claim test cases are flagged.
- All four chart types and both export formats work.

## 9. Build Phases

| Phase | Scope |
|-------|-------|
| **Phase 1: Frontend (current)** | All screens built with Inertia and React using dummy data. Non-functional UI only. Includes PWA manifest so it can be installed |
| Phase 2: Backend | Database, auth, real saving, QR generation and lookup, assistance logging |
| Phase 3: Analytics and Reports | Real charts from the database, CSV and PDF export |
| Phase 4: Polish | Service worker caching, testing, pilot with sample data |

## 10. Assumptions

- One office uses the system, with a small number of staff accounts.
- Staff phones have a working camera and internet.
- The "maximum claims per year" value is set by the office. We will start with a default and make it configurable.

## 11. Risks

| Risk | Mitigation |
|------|------------|
| Camera access is blocked on non-HTTPS pages | Use HTTPS in testing (tunnel) and in deployment |
| Phone browsers differ in camera behavior | Test on Android Chrome and iPhone Safari early |
| Large photo uploads are slow | Compress images in the browser before upload |
| QR codes copied or shared | QR holds a random token, and each scan is checked against the live record |

## 12. Open Questions (need a group decision)

1. **What is the "maximum claims per year"?** The app currently uses TUPAD 1, SLP 2, Kabuhayan 1 per calendar year. Confirm these.
2. **Who triggers "notify Field Staff"?** We assume an in-app notice or badge, not SMS or email.
3. **Does Field Staff see only their own encoded records, or all records?** We assume all records in their office.
4. **How is the QR given to the beneficiary?** Printed card, or shown on screen? We assume both are supported.
