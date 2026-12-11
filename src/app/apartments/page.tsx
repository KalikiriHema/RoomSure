"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DEMO_APARTMENTS_AND_HOUSES } from "@/lib/demo-data";

type FilterType = "ALL" | "APARTMENT" | "INDIVIDUAL_HOUSE";

export default function ApartmentsPage() {
  const [isDemo, setIsDemo] = useState(false);
  useEffect(() => {
    queueMicrotask(() => {
      setIsDemo(new URLSearchParams(window.location.search).get("demo") === "true");
    });
  }, []);
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [signedId, setSignedId] = useState<string | null>(null);

  if (!isDemo) {
    return (
      <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
        <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <Link href="/" className="text-sm hover:text-white">
              &larr; Home
            </Link>
            <span className="text-xs font-semibold text-[#EAEAE3]">Apartments &amp; Houses</span>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
          <h1 className="text-2xl font-bold text-[#18181B]">
            No Apartments or Individual Houses listed yet
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Verified 1BHK/2BHK/3BHK flats and individual houses will appear here once properties are onboarded.
          </p>
        </div>
      </main>
    );
  }

  const filtered = DEMO_APARTMENTS_AND_HOUSES.filter((item) =>
    filter === "ALL" ? true : item.type === filter
  );

  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
      <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setIsDemo(false);
              window.history.replaceState(null, "", "/apartments");
            }}
            className="text-sm font-medium hover:text-white"
          >
            &larr; Exit Demo
          </button>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/stays?demo=true" className="text-[#EAEAE3] hover:text-white">
              PGs &amp; Hostels
            </Link>
            <Link href="/hotels?demo=true" className="text-[#EAEAE3] hover:text-white">
              Hotels
            </Link>
            <Link href="/apartments?demo=true" className="text-white underline decoration-[#DFDFD6] underline-offset-4">
              Apartments &amp; Houses
            </Link>
          </div>
          <span className="rounded bg-[#DFDFD6] px-2.5 py-0.5 text-xs font-semibold text-[#18181B]">
            Static Demo Mode
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-[#18181B]">Apartments &amp; Individual Houses</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Verified 1BHK/2BHK/3BHK homes with clear family/couple rules, maintenance, and online rental agreements.
        </p>

        {/* Filter Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: "ALL", label: "All Homes" },
            { id: "APARTMENT", label: "Family / Apartments" },
            { id: "INDIVIDUAL_HOUSE", label: "Individual Houses" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as FilterType)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? "bg-[#5E6B52] text-white"
                  : "bg-[#D5D4CC]/40 text-[#18181B] hover:bg-[#D5D4CC]/60"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-6">
          {filtered.map((flat) => (
            <div key={flat.id} className="rounded-2xl border border-[#D5D4CC] bg-[#DFDFD6]/30 p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="rounded bg-[#5E6B52] px-2 py-0.5 text-xs font-semibold text-white">
                    {flat.type === "INDIVIDUAL_HOUSE" ? "Individual House" : "Apartment"}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-[#18181B]">{flat.title}</h2>
                  <p className="text-sm font-medium text-[#5E6B52]">Allowed: {flat.crowd}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-[#18181B]">
                    ₹{flat.rent.toLocaleString("en-IN")}/mo
                  </p>
                  <p className="text-xs text-[#57534E]">
                    + ₹{flat.maintenance.toLocaleString("en-IN")} maintenance
                  </p>
                </div>
              </div>

              {/* Clear Rules Card */}
              <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-[#D5D4CC] bg-[#EAEAE3] p-3 text-sm">
                <div>
                  <p className="text-xs text-[#57534E]">Security Deposit</p>
                  <p className="font-bold text-[#18181B]">₹{flat.deposit.toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-xs text-[#57534E]">Lock-in Commitment</p>
                  <p className="font-bold text-[#18181B]">{flat.lockInMonths} Months</p>
                </div>
                <div>
                  <p className="text-xs text-[#57534E]">Notice Period</p>
                  <p className="font-bold text-[#18181B]">{flat.noticeDays} Days</p>
                </div>
              </div>

              <div className="mt-5">
                {signedId === flat.id ? (
                  <div className="rounded-lg border border-[#5E6B52] bg-[#5E6B52]/15 p-3 text-sm text-[#18181B]">
                    Digital Rental Agreement initiated! OTP verification link sent for e-sign.
                  </div>
                ) : (
                  <button
                    onClick={() => setSignedId(flat.id)}
                    className="rounded-lg bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-[#EAEAE3] hover:bg-[#3b3837]"
                  >
                    Book &amp; Generate Online Rental Agreement
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
