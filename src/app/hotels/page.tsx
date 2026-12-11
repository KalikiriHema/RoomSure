"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DEMO_HOTELS } from "@/lib/demo-data";

export default function HotelsPage() {
  const [isDemo, setIsDemo] = useState(false);
  useEffect(() => {
    queueMicrotask(() => {
      setIsDemo(new URLSearchParams(window.location.search).get("demo") === "true");
    });
  }, []);
  const [selectedRoom, setSelectedRoom] = useState(DEMO_HOTELS[0].rooms[0].id);
  const [requested, setRequested] = useState(false);

  if (!isDemo) {
    return (
      <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
        <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <Link href="/" className="text-sm hover:text-white">
              &larr; Home
            </Link>
            <span className="text-xs font-semibold text-[#EAEAE3]">Hotels &amp; Short-Stay</span>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
          <h1 className="text-2xl font-bold text-[#18181B]">No verified hotels listed yet</h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Verified hotels &amp; short-stay rooms will appear here once properties are onboarded.
          </p>
        </div>
      </main>
    );
  }

  const hotel = DEMO_HOTELS[0];

  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
      <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setIsDemo(false);
              window.history.replaceState(null, "", "/hotels");
            }}
            className="text-sm font-medium hover:text-white"
          >
            &larr; Exit Demo
          </button>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/stays?demo=true" className="text-[#EAEAE3] hover:text-white">
              PGs &amp; Hostels
            </Link>
            <Link href="/hotels?demo=true" className="text-white underline decoration-[#DFDFD6] underline-offset-4">
              Hotels
            </Link>
            <Link href="/apartments?demo=true" className="text-[#EAEAE3] hover:text-white">
              Apartments &amp; Houses
            </Link>
          </div>
          <span className="rounded bg-[#DFDFD6] px-2.5 py-0.5 text-xs font-semibold text-[#18181B]">
            Static Demo Mode
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-[#D5D4CC] bg-[#DFDFD6]/30 p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded bg-[#5E6B52] px-2 py-0.5 text-xs font-semibold text-white">
                Hotel &amp; Short-Stay
              </span>
              <h1 className="mt-2 text-2xl font-bold text-[#18181B]">{hotel.name}</h1>
              <p className="text-sm text-[#57534E]">{hotel.area}</p>
            </div>
            {hotel.liveViewers >= 2 && (
              <span className="rounded-full bg-[#5E6B52] px-3 py-1 text-xs font-semibold text-[#EAEAE3]">
                {hotel.liveViewers} people viewing now
              </span>
            )}
          </div>

          <div className="mt-6 grid gap-3 rounded-xl border border-[#D5D4CC] bg-[#EAEAE3] p-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-[#57534E]">Nightly Tariff</p>
              <p className="text-base font-bold text-[#18181B]">₹{hotel.nightlyTariff.toLocaleString("en-IN")}/night</p>
            </div>
            <div>
              <p className="text-xs text-[#57534E]">Security Deposit</p>
              <p className="text-base font-bold text-[#18181B]">₹{hotel.securityDeposit}</p>
            </div>
            <div>
              <p className="text-xs text-[#57534E]">Check-In</p>
              <p className="text-base font-bold text-[#18181B]">{hotel.checkInTime}</p>
            </div>
            <div>
              <p className="text-xs text-[#57534E]">Check-Out</p>
              <p className="text-base font-bold text-[#18181B]">{hotel.checkOutTime}</p>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-semibold text-[#18181B]">
              Select Room (Floor &rarr; Room)
            </label>
            <select
              value={selectedRoom}
              onChange={(e) => setSelectedRoom(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#D5D4CC] bg-white/80 px-3 py-2.5 text-sm text-[#18181B] sm:max-w-md"
            >
              {hotel.rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>

            <div className="mt-4">
              {requested ? (
                <div className="rounded-xl border border-[#5E6B52] bg-[#5E6B52]/15 p-4 text-sm text-[#18181B]">
                  Hotel room request sent! Owner/front-desk will confirm within{" "}
                  <strong>24 hours</strong> (usually within minutes).
                </div>
              ) : (
                <button
                  onClick={() => setRequested(true)}
                  className="rounded-lg bg-[#18181B] px-6 py-3 text-sm font-semibold text-[#EAEAE3] hover:bg-[#3b3837]"
                >
                  Request to Book Room
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
