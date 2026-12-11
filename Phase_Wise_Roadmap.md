# Phase-Wise Product & Testing Roadmap — Roomsure

> **Core Motto:** *Automate property operations and rent payments—and earn a commission on every online booking and monthly rent payment.*

---

## Phase 1: PGs/Hostels & Hotels (Core MVP)
**Goal:** Launch trust-first booking, multi-building Owner + Warden management, and automated online rent/booking commissions at ₹0/month fixed cost.

### What We Build
1. **Trust-First Listings:**
   * Live-camera photo capture at registration (no old/edited gallery uploads).
   * Exact inventory: `Floor → Room → Bed` (PGs) and `Floor → Room` (Hotels).
   * Real-time **Live Viewer Count** badge (*"4 people viewing now"* when ≥ 2, or *"12 people viewed today"*).
2. **Transparent Tenant Terms:**
   * Upfront Cost & Rule Card: Monthly Rent/Tariff + Security Deposit + **One-time Registration Fee** + **Notice Period** + **Fixed Commitment / Lock-in Period** + Extra charges.
   * Owner dashboard tracks **Join Date**, **Lock-in End Date**, and **Notice Period Status**.
3. **24-Hr Request-to-Book Confirmation:**
   * Maximum **1-day (24-hour)** confirmation window; seekers get notified within minutes/hours as soon as the owner/warden responds.
   * Instant fallback suggestions if rejected (filled offline) or expired.
4. **Multi-Building Owner + Warden Dashboard:**
   * **Owner:** Manages multiple buildings, sets rent/billing rules, receives all online payouts directly.
   * **Warden (Per Building):** Approves bookings, quick-blocks beds for walk-ins, uploads live photos (no access to owner bank/revenue).
5. **Automated Billing & Zero-Cost Notifications:**
   * Owner-configurable **billing reset day** (1st, 5th, 10th, or Join Date) + **grace period**.
   * **Pro-rata** calculation for mid-month joiners.
   * **Paid vs. Not Paid** tracker (auto-updates on online payment; manual cash marking with `collected_by` audit).
   * Free **Push, In-App, Email** reminders + 1-tap `wa.me` WhatsApp share link.
6. **Payment-Verified Ratings:**
   * 1-tap category ratings unlocked only for paying bookings/tenants.

### Periodic Testing Checkpoint (End of Phase 1)
* Pilot with **3–5 real PG owners & 1–2 small hotels** in one local area.
* Verify: 24-hr confirmation flow, pro-rata math, warden vs. owner permissions, and automated billing-day reminders.

---

## Phase 2: Individual Houses & Apartments/Flats + Smart Add-ons
**Goal:** Expand to families, couples, and groups with digital rental agreements and smart discovery tools.

### What We Build
1. **Separate Section: Individual Houses & Apartments (1BHK/2BHK/3BHK):**
   * **Online Rental Agreements:** Digital agreement generation (rent, deposit, lock-in, notice period, maintenance) with OTP/e-sign.
   * **Flat & Maintenance Tracking:** Track family/group tenants per flat + monthly rent & maintenance payments.
2. **Smart Add-ons:**
   * **AI Register Photo Draft:** Snap handwritten register → Gemini Vision extracts into editable table → 1-click Excel export (+ CSV/WhatsApp paste).
   * **Destination Distance Calculator:** Enter college/office once to see travel distance/time on every listing.
   * **Crowd Match Tags:** Shows whether current PG residents are mostly students or working professionals.
   * **Nearby Essentials Guide:** Cached map of nearby messes, restaurants, medical shops, groceries, gyms, and laundries.

### Periodic Testing Checkpoint (End of Phase 2)
* Pilot with **5–10 apartment/house owners** for digital agreement signing and monthly rent/maintenance collection.
* Test AI register import accuracy on real handwritten PG registers.

---

## Phase 3: Growth & Ads
**Goal:** Scale revenue beyond booking and rent commissions.

### What We Build
1. **Paid Owner Subscription Plans:** Optional plans for large/new properties.
2. **Featured Stay Promotions:** Paid top placements for faster bookings.
3. **Local Business Ads:** Paid listings for nearby messes, cafes, gyms, and laundries in the Neighborhood Guide.

### Periodic Testing Checkpoint (End of Phase 3)
* A/B test featured listing conversion rates and local business ad click-through rates.
