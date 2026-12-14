"use client";

import { useState } from "react";
import Link from "next/link";

export default function PromotePage() {
  const [selectedPlan, setSelectedPlan] = useState<"free" | "pro">("free");
  const [featuredActive, setFeaturedActive] = useState(false);

  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
      <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/dashboard" className="text-sm hover:text-white">
            &larr; Back to Dashboard
          </Link>
          <span className="text-sm font-semibold text-[#DFDFD6]">
            Phase 3 &bull; Growth &amp; Promotions
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-[#18181B]">Grow Bookings &amp; Local Reach</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Optional owner plans, featured stay boosts, and local business ads in the Neighborhood Guide.
        </p>

        {/* Owner Plans */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div
            className={`rounded-2xl border p-6 ${
              selectedPlan === "free" ? "border-[#5E6B52] bg-[#DFDFD6]/40" : "border-[#D5D4CC] bg-[#DFDFD6]/20"
            }`}
          >
            <h2 className="text-lg font-bold text-[#18181B]">Free Launch Plan</h2>
            <p className="mt-1 text-2xl font-extrabold text-[#5E6B52]">₹0 / month</p>
            <p className="mt-2 text-sm text-[#57534E]">
              Full Owner + Warden dashboard, 24-hr booking queue, and automated rent tracking.
            </p>
            <button
              onClick={() => setSelectedPlan("free")}
              className="mt-4 rounded-lg border border-[#5E6B52] px-4 py-2 text-sm font-semibold text-[#18181B]"
            >
              {selectedPlan === "free" ? "Current Plan" : "Select Free"}
            </button>
          </div>

          <div
            className={`rounded-2xl border p-6 ${
              selectedPlan === "pro" ? "border-[#5E6B52] bg-[#D5D4CC]/50" : "border-[#D5D4CC] bg-[#D5D4CC]/25"
            }`}
          >
            <h2 className="text-lg font-bold text-[#18181B]">Growth Pro</h2>
            <p className="mt-1 text-2xl font-extrabold text-[#18181B]">₹999 / month</p>
            <p className="mt-2 text-sm text-[#57534E]">
              Priority search placement, multi-building analytics, and automated agreement templates.
            </p>
            <button
              onClick={() => setSelectedPlan("pro")}
              className="mt-4 rounded-lg bg-[#5E6B52] px-4 py-2 text-sm font-semibold text-white hover:bg-[#18181B]"
            >
              {selectedPlan === "pro" ? "Selected" : "Upgrade to Pro"}
            </button>
          </div>
        </div>

        {/* Featured Stay & Local Business Ads */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#D5D4CC] bg-[#DFDFD6]/30 p-6">
            <h3 className="text-lg font-bold text-[#18181B]">Featured Stay Boost</h3>
            <p className="mt-1 text-sm text-[#57534E]">
              Pin your PG or hostel to the top of student/professional searches in your area.
            </p>
            <button
              onClick={() => setFeaturedActive((v) => !v)}
              className="mt-4 rounded-lg bg-[#18181B] px-4 py-2 text-sm font-semibold text-[#EAEAE3] hover:bg-[#3b3837]"
            >
              {featuredActive ? "Featured Boost Active ✓" : "Boost Stay (₹499/wk)"}
            </button>
          </div>

          <div className="rounded-2xl border border-[#D5D4CC] bg-[#57534E]/20 p-6">
            <h3 className="text-lg font-bold text-[#18181B]">Local Business Ads</h3>
            <p className="mt-1 text-sm text-[#57534E]">
              Promote nearby messes, tiffin services, gyms, and laundries on the Neighborhood Guide.
            </p>
            <span className="mt-4 inline-block rounded-lg border border-[#57534E] px-4 py-2 text-xs font-semibold text-[#18181B]">
              Self-Serve Ad Portal Ready
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
