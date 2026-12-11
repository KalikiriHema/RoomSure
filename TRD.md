# Technical Requirements Document (TRD) — Roomsure

> [!NOTE]
> **Living Document:** Paired with `PRD_and_Implementation_Plan.md`. Updated in parallel whenever architecture or requirements change.

---

## 1. Tech Stack (₹0/Month MVP Launch)
* **Frontend & PWA:** Next.js (App Router, TypeScript), Tailwind CSS hosted on **Vercel** (Free Hobby tier)
* **Database:** **Neon** (Serverless PostgreSQL — Free tier) with **Prisma ORM**
* **Auth:** **Auth.js (NextAuth)** (100% free, open-source)
* **Cache & Real-Time State:** **Upstash Redis** (Free tier: 10k commands/day)
* **Media Storage:** **Cloudflare R2** (Free tier: 10GB storage, zero egress fees for live-camera photos)
* **Payments & Split Payouts:** Razorpay (with Razorpay Route for automated owner payouts minus commission)
* **Notifications (Zero-Cost):**
  * Web Push: `web-push` (VAPID keys)
  * Email: Resend / Brevo
  * WhatsApp: `wa.me` 1-tap deep links
* **Scheduled Jobs:** Vercel Cron / `pg_cron`
* **Phase 2 AI & Maps:** Gemini Flash (Vision) for register photo draft; Google Maps / Mapbox (cached)

---

## 2. Core Data Model (Phase 1)

### Users & RBAC
* `users`: `id`, `name`, `phone`, `email`, `role` (`SEEKER | OWNER | WARDEN | SUPER_ADMIN`), `created_at`
* `warden_assignments`: `id`, `warden_id`, `property_id`, `assigned_by_owner_id` *(Restricts warden access strictly to assigned building)*

### Properties & Inventory
* `properties`: `id`, `owner_id`, `type` (`PG | HOTEL | APARTMENT`), `name`, `address`, `lat`, `lng`, `billing_reset_day` (`1`, `5`, `10`, or `JOIN_DATE`), `grace_period_days`, `razorpay_account_id`, `is_verified`
* `stay_terms`: `property_id`, `monthly_rent`, `security_deposit`, `registration_fee`, `notice_period_days`, `lock_in_months`, `extra_charges_json`
* `media`: `id`, `property_id`, `url`, `captured_at_utc`, `captured_by_user_id`, `is_live_camera` (`true`)
* `floors`: `id`, `property_id`, `floor_number`
* `rooms`: `id`, `floor_id`, `room_number`, `room_type` (`SINGLE | DOUBLE | TRIPLE | HOTEL_ROOM`)
* `beds` *(PGs)*: `id`, `room_id`, `bed_label`, `status` (`AVAILABLE | OCCUPIED | NOTICE_PERIOD | BLOCKED`)

### Bookings (24-Hr Confirmation Flow)
* `bookings`: `id`, `seeker_id`, `property_id`, `bed_id` (or `room_id`), `check_in_date`, `check_out_date` *(Hotels)*, `status` (`PENDING_CONFIRMATION | CONFIRMED | REJECTED | EXPIRED | CANCELLED`), `expires_at` (`created_at + 24h`), `confirmed_by_user_id`, `payment_order_id`

### Tenants & Billing
* `tenancies`: `id`, `tenant_id`, `property_id`, `bed_id`, `join_date`, `lock_in_end_date`, `notice_given_date`, `status` (`ACTIVE | NOTICE | MOVED_OUT`)
* `invoices`: `id`, `tenancy_id`, `billing_month`, `base_rent`, `pro_rata_days`, `extras`, `total_due`, `amount_paid`, `status` (`UNPAID | PARTIAL | PAID`), `payment_mode` (`ONLINE | CASH`), `collected_by_user_id` *(for Warden cash audit)*, `paid_at`

### Trust & Reviews
* `reviews`: `id`, `property_id`, `user_id`, `invoice_id` *(or `booking_id` — enforces payment verification)*, `category_scores_json`, `created_at`

---

## 3. Key Technical Flows

1. **Live-Camera Photo Capture:**
   * Browser uses `navigator.mediaDevices.getUserMedia()` to capture frames directly (no `<input type="file">` gallery).
   * Image is uploaded to Cloudflare R2 via pre-signed URL; server stamps `captured_at_utc`.
2. **24-Hr Request-to-Book:**
   * Seeker submits booking → `status = PENDING_CONFIRMATION`, `expires_at = now + 24h`.
   * Instant Web Push + In-App alert sent to Owner & assigned Warden.
   * Owner/Warden taps `Confirm` → bed locks (`OCCUPIED`), payment settles, tenancy created.
   * Cron job runs every 15 mins to mark past-due `PENDING_CONFIRMATION` bookings as `EXPIRED` and notify the seeker.
3. **Live Viewer Count:**
   * On listing view, set Redis key `pg_viewer:{property_id}:{session_id}` with `EX 60` (60s TTL).
   * Count active keys; display badge only if count `>= 2`.
4. **Daily Billing & Reminder Cron:**
   * Runs daily at `08:00 AM` IST:
     * Generates monthly invoices for properties whose `billing_reset_day` matches today (applying pro-rata for mid-month joiners).
     * Sends free Web Push + Email reminders for pre-due, due-day, and overdue invoices.

---

## 4. Security & Anti-Fraud
* **RBAC Middleware:** Every `/api/owner/*` and `/api/warden/*` route verifies `user_id` ownership or `warden_assignments` for the target `property_id`.
* **Payment-Verified Reviews:** API rejects review creation unless a `PAID` booking or invoice exists for `(user_id, property_id)`.
* **Payout Isolation:** Wardens have zero read/write access to `razorpay_account_id` or settlement reports.
