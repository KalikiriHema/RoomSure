# Product Requirements Document (PRD) & Implementation Plan

> [!NOTE]
> **Living Document:** This document is maintained in parallel with ongoing requirement discussions and updates.

---

## 1. Core Vision & Motto
**Core Motto:** *Automate property operations and rent payments—and earn a commission on every online booking and monthly rent payment.*

We are building a **trust-first stay booking platform** and **free property management dashboard** for **PGs/Hostels, Hotels, and (in Phase 2) Individual Houses & Apartments/Flats**.

* **For Stay Seekers:** Real live-camera photos, exact bed/room selection, transparent upfront costs & stay terms (rent, deposit, registration fee, lock-in, notice period), honest payment-verified ratings, live viewer counts, and automatic distance + nearby essentials.
* **For Property Owners:** Replaces paper registers and Excel with a free mobile-first dashboard to manage multiple buildings, delegate to wardens, balance online + walk-in guests, and **automate monthly rent collection**.

---

## 2. User Roles & Permissions

### Stay Seekers
* **PG & Hostel Seekers:** Students and working professionals looking for shared/single beds with clear food, Wi-Fi, hygiene, deposit, registration fee, lock-in, and notice period rules.
* **Hotel & Short-Stay Guests:** Travelers and short-term visitors booking rooms by the night/week with real photos and instant availability.
* **Apartment & Individual House Seekers (Phase 2):** Families, couples, or groups looking for 1BHK/2BHK/3BHK flats or houses with online rental agreements.

### Property Owners & Wardens (Multi-Building RBAC)
An **Owner** can manage multiple properties/buildings under one login and assign a **Warden** to a specific building.

| Action | Owner | Warden (Assigned Building Only) |
| :--- | :---: | :---: |
| **Approve/Reject 24-hr Booking Requests** | ✅ | ✅ |
| **Allocate Beds & Quick-Block Walk-ins** | ✅ | ✅ |
| **Upload Live-Camera Photos** | ✅ | ✅ |
| **View Paid vs. Unpaid List** | ✅ | ✅ |
| **Mark Cash Payment** | ✅ | ✅ *(Logs `collected_by: warden_id`)* |
| **Bank Account & Payouts** | ✅ | ❌ *(All online payments go straight to Owner)* |
| **Set Rent, Deposit & Billing Rules** | ✅ | ❌ |
| **Delete Members / Edit Financials** | ✅ | ❌ |

---

## 3. Core Features

### A. Real Photos, Exact Availability & Live Demand
* **Live-Camera Upload:** Owners/wardens capture live photos in-app (no old/edited gallery uploads) with server-side timestamping.
* **Exact Bed / Room Booking:**
  * **PGs:** `Floor → Room → Bed` (state-based: Available, Occupied, Notice Period, Blocked).
  * **Hotels:** `Floor → Room` (date-range calendar availability).
* **Request-to-Book (Up to 24-Hour Confirmation):**
  * Maximum confirmation window is **1 day (24 hours)**; tenants receive availability notifications **within minutes or hours** as soon as the owner/warden responds.
  * If rejected (filled offline) or expired, the user is immediately shown similar available properties nearby.
* **Real-Time Social Proof:** Displays real live viewer counts (e.g., *"4 people viewing now"* when ≥ 2, or *"12 people viewed today"*).

### B. Transparent Tenant Terms & Tracking
* **Upfront Cost & Rule Card (Shown Before Booking):**
  * Monthly Rent / Tariff
  * Security Deposit
  * One-time **Registration Fee**
  * **Notice Period** (e.g., 30 days)
  * **Fixed Commitment / Lock-in Period** (e.g., 3 or 6 months)
  * Extra charges (electricity, food, etc.)
* **Owner Dashboard Tracking:** Automatically tracks each tenant's **Join Date**, **Lock-in End Date**, and **Notice Period Status**.

### C. Automated Billing & Free Notifications
* **Owner-Configurable Billing Rules (Per Property):**
  * **Billing Cycle Reset Day:** Owner chooses `1st of month` (default), `5th`, `10th`, or `Join Date`.
  * **Grace Period:** Configurable days before marking a tenant as Overdue.
* **Mid-Month Joiners (Pro-Rata):** Automatically calculates remaining days for the first month (`(Monthly Rent / Days in Month) × Remaining Days`), then syncs to the monthly cycle.
* **Paid vs. Not Paid Tracker:** Auto-updates when tenants pay online; supports manual `"Mark Paid (Cash)"` with audit trail.
* **100% Free Notifications:** Automated **Push, In-App, and Email** reminders (pre-due, due-day, overdue) + a **1-tap WhatsApp share link** (`wa.me`) for manual follow-ups.

### D. Payment-Verified Ratings
* Only users who booked or paid rent through the payment gateway can leave **1-tap category ratings** (no AI review summaries in MVP).
  * **PGs:** Food, Water, Wi-Fi, Hygiene, Deposit Transparency, Warden/Owner Behavior.
  * **Hotels:** Cleanliness, Wi-Fi, Check-in & Staff Behavior, Safety & Location, Photo Accuracy, Value for Money.
  * **Apartments (Phase 2):** Water/Power Backup, Maintenance, Society Safety, Deposit Transparency, Owner Behavior, Internet.

---

## 4. Monetization (Commission on Every Payment)
* **Phase 1 (Launch):** Free owner dashboard → earn **commission on every online booking**, **service fee on every monthly online rent payment** (incentivized via instant digital receipts & auto-reconciliation), and **online rental agreement** fees (Phase 2).
* **Phase 2–3 (Scale):** Paid owner subscription plans, featured stay promotions, and local business ads (messes, gyms, laundries) in the Neighborhood Guide.

---

## 5. Phase-Wise Implementation & Periodic Testing Plan

### Phase 1: PGs/Hostels & Hotels (Core MVP)
* **Build:**
  * Live-camera property registration.
  * Multi-building Owner + Per-Building Warden dashboard.
  * Transparent Cost & Rule Card (Rent + Deposit + Registration Fee + Notice Period + Lock-in) & tenant join/lock-in tracking.
  * 24-hr max Request-to-Book confirmation + 2-second Quick-Block for walk-ins.
  * Pro-rata first-month math + Owner-configurable Paid/Not Paid tracker.
  * Free Push, In-App, Email reminders + 1-tap WhatsApp share link.
  * Live viewer count badge + 1-tap payment-verified ratings.
* **Periodic Testing:**
  * Pilot with **3–5 real PG owners & 1–2 small hotels** in one local area.
  * Verify 24-hr confirmation flow, pro-rata math, warden vs. owner permissions, and automated billing-day reminders.

### Phase 2: Individual Houses & Apartments/Flats + Smart Add-ons
* **Build:**
  * Separate section for **Individual Houses & Apartments (1BHK/2BHK/3BHK)**.
  * **Online Rental Agreements** (digital generation + OTP/e-sign) & monthly rent + maintenance tracking.
  * **AI Register Photo Draft** (snap register → editable preview → Excel export) + CSV/WhatsApp paste.
  * **Destination Distance Calculator** (college/office travel time) + **Crowd Match** tags.
  * **Nearby Essentials Guide** (messes, medical, groceries, gyms, laundry).
* **Periodic Testing:**
  * Pilot with **5–10 apartment/house owners** for agreement signing and monthly rent/maintenance collection.
  * Test AI register import accuracy on real handwritten PG registers.

### Phase 3: Growth & Ads
* **Build:** Paid owner subscription plans, Featured Stay Promotions, and Local Business Ads.
* **Periodic Testing:** A/B test featured listing conversion rates and local business ad clicks.


---

## Updated Implementation Status & Next Steps (PGs & Hostels Focus)

### Completed
- **Domain Focus:** Scoped exclusively to **PGs & Hostels** (removed Hotels, Apartments, and Individual Houses).
- **Separated Auth Portals:**
  - **Stay Seekers (`/login`):** Username/Email + Password (`scrypt`), Forgot/Reset Password (`/api/v1/auth/forgot-password`, `/api/v1/auth/reset-password`), Google OAuth 2.0, Deferred Auth (`GoogleOneTap`), and Demo Stay Seeker.
  - **Property Partners (`/partner/login`):** Dedicated Owner & Warden onboarding (`/api/v1/partner/register`, `/api/v1/partner/properties`) + Demo Owner, Warden, and Admin.
- **Stay Seeker Portal (`/stays` & `/my-stay`):** PG discovery, active tenancy summary, UPI rent payment, downloadable receipts, move-out notice, and maintenance tickets.
- **SOLID Backend & Resilience (`/api/v1/`):** Standardized responses & global exception handling (`withApiHandler`), RBAC (`hasPermission`, `verifyPropertyAccess`), AES-256-GCM field encryption, immutable audit logging (`.roomsure-audit.jsonl`), idempotency keys, sliding-window rate limiting, retry with exponential backoff, and HMAC-SHA256 webhook verification.

### Next Steps
1. **Sync Neon Postgres:** Run `npx prisma db push` (or apply `prisma_schema.sql` in Neon SQL Editor) once DNS/network access to `neon.tech` is available.
2. **Razorpay Integration:** Wire `/my-stay` and `POST /api/v1/bookings` to Razorpay Checkout + `/api/v1/webhooks/payments`.
3. **Live Dashboards:** Connect `/dashboard` and `/admin` to live Prisma-backed `/api/v1/` endpoints (keeping `?demo=1` for demos).
4. **Pre-Deployment:** Switch Owner/Warden auth to Mobile Number + OTP.
