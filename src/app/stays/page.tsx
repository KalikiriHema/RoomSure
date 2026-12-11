"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DEMO_PGS } from "@/lib/demo-data";

type GenderFilter = "ALL" | "MEN" | "WOMEN" | "COLIVE";

interface ApiBed {
  id: string;
  label?: string | null;
  bedNumber?: string | null;
}

interface ApiRoom {
  roomNumber?: string | null;
  beds?: ApiBed[];
}

interface ApiFloor {
  floorNumber?: number | null;
  rooms?: ApiRoom[];
}

interface ApiStayTerms {
  monthlyRent?: number | null;
  securityDeposit?: number | null;
  registrationFee?: number | null;
  noticePeriodDays?: number | null;
  lockInMonths?: number | null;
}

interface ApiProperty {
  id: string;
  name: string;
  city?: string | null;
  address?: string | null;
  genderType?: string | null;
  stayTerms?: ApiStayTerms | null;
  floors?: ApiFloor[];
}

export default function StaysPage() {
  const [isDemo, setIsDemo] = useState(false);
  const [liveProperties, setLiveProperties] = useState<ApiProperty[]>([]);
  const [liveLoading, setLiveLoading] = useState(true);
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("ALL");
  const [areaQuery, setAreaQuery] = useState("");
  const [maxBudget, setMaxBudget] = useState<number>(20000);
  const [selectedBeds, setSelectedBeds] = useState<Record<string, string>>({});
  const [requestedId, setRequestedId] = useState<string | null>(null);

  useEffect(() => {
    const demo = new URLSearchParams(window.location.search).get("demo") === "true";
    queueMicrotask(() => {
      setIsDemo(demo);
    });
    if (demo) {
      return;
    }

    let cancelled = false;
    fetch("/api/properties?type=PG")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setLiveProperties(Array.isArray(data?.properties) ? data.properties : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLiveProperties([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLiveLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!isDemo) {
    return (
      <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
        <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <Link href="/" className="text-sm hover:text-white">
              &larr; Home
            </Link>
            <span className="text-xs font-semibold text-[#EAEAE3]">PGs &amp; Hostels</span>
          </div>
        </header>

        {liveLoading ? (
          <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
            <p className="text-sm text-[#57534E]">Loading verified stays...</p>
          </div>
        ) : liveProperties.length === 0 ? (
          <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
            <h1 className="text-2xl font-bold text-[#18181B]">No verified stays listed yet</h1>
            <p className="mt-2 text-sm text-[#57534E]">
              Verified PGs and hostels will appear here once properties are onboarded.
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-bold text-[#18181B]">PGs &amp; Hostels</h1>
            <p className="mt-1 text-sm text-[#57534E]">
              Verified stays with upfront rent, deposit, registration fee, and lock-in rules.
            </p>

            <div className="mt-6 space-y-6">
              {liveProperties.map((pg) => {
                const beds = (pg.floors ?? []).flatMap((f) =>
                  (f.rooms ?? []).flatMap((r) =>
                    (r.beds ?? []).map((b) => ({
                      id: b.id,
                      label:
                        b.label ||
                        `Room ${r.roomNumber ?? "-"} • Bed ${b.bedNumber ?? b.id.slice(0, 4)}`,
                    }))
                  )
                );
                const terms = pg.stayTerms;
                const monthlyRent = terms?.monthlyRent ?? 0;
                const securityDeposit = terms?.securityDeposit ?? 0;
                const registrationFee = terms?.registrationFee ?? 0;
                const noticePeriodDays = terms?.noticePeriodDays ?? 30;
                const lockInMonths = terms?.lockInMonths ?? 0;

                return (
                  <div
                    key={pg.id}
                    className="rounded-2xl border border-[#D5D4CC] bg-[#DFDFD6]/30 p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        {pg.genderType && (
                          <span className="rounded bg-[#5E6B52] px-2 py-0.5 text-xs font-semibold text-white">
                            {pg.genderType} PG
                          </span>
                        )}
                        <h2 className="mt-2 text-xl font-bold text-[#18181B]">{pg.name}</h2>
                        <p className="text-sm text-[#57534E]">
                          {[pg.address, pg.city].filter(Boolean).join(", ") || "Verified Property"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 rounded-xl border border-[#D5D4CC] bg-[#EAEAE3] p-4 sm:grid-cols-5">
                      <div>
                        <p className="text-xs text-[#57534E]">Monthly Rent</p>
                        <p className="text-base font-bold text-[#18181B]">
                          ₹{monthlyRent.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#57534E]">Security Deposit</p>
                        <p className="text-base font-bold text-[#18181B]">
                          ₹{securityDeposit.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#57534E]">Registration Fee</p>
                        <p className="text-base font-bold text-[#18181B]">
                          ₹{registrationFee.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#57534E]">Notice Period</p>
                        <p className="text-base font-bold text-[#18181B]">{noticePeriodDays} Days</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#57534E]">Lock-in</p>
                        <p className="text-base font-bold text-[#18181B]">{lockInMonths} Months</p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                      {beds.length > 0 ? (
                        <div className="w-full sm:max-w-xs">
                          <label className="block text-xs font-semibold text-[#18181B]">
                            {beds.length} Vacant {beds.length === 1 ? "Bed" : "Beds"} — Select Exact Bed:
                          </label>
                          <select
                            value={selectedBeds[pg.id] ?? beds[0]?.id}
                            onChange={(e) =>
                              setSelectedBeds((prev) => ({ ...prev, [pg.id]: e.target.value }))
                            }
                            className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white/80 px-3 py-2 text-xs font-medium text-[#18181B]"
                          >
                            {beds.map((bed) => (
                              <option key={bed.id} value={bed.id}>
                                {bed.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <span className="text-xs text-[#57534E]">Contact owner for bed availability</span>
                      )}

                      {requestedId === pg.id ? (
                        <span className="rounded-lg bg-[#5E6B52]/20 px-4 py-2 text-xs font-semibold text-[#18181B]">
                          Booking request sent! (24-hr confirmation)
                        </span>
                      ) : (
                        <button
                          onClick={() => setRequestedId(pg.id)}
                          className="rounded-lg bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-[#EAEAE3] hover:bg-[#3b3837]"
                        >
                          Request to Book
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    );
  }

  const filteredPgs = DEMO_PGS.filter((pg) => {
    const matchesGender = genderFilter === "ALL" ? true : pg.genderType === genderFilter;
    const matchesArea =
      areaQuery.trim() === "" ||
      pg.area.toLowerCase().includes(areaQuery.toLowerCase()) ||
      pg.name.toLowerCase().includes(areaQuery.toLowerCase());
    const matchesBudget = pg.monthlyRent <= maxBudget;
    return matchesGender && matchesArea && matchesBudget;
  });

  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
      <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setIsDemo(false);
              window.history.replaceState(null, "", "/stays");
            }}
            className="text-sm font-medium hover:text-white"
          >
            &larr; Exit Demo
          </button>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/stays?demo=true" className="text-white underline decoration-[#DFDFD6] underline-offset-4">
              PGs &amp; Hostels
            </Link>
            <Link href="/hotels?demo=true" className="text-[#EAEAE3] hover:text-white">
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
        <h1 className="text-2xl font-bold text-[#18181B]">PGs &amp; Hostels</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Live-camera verified stays with upfront rent, deposit, registration fee, and lock-in rules.
        </p>

        {/* Men / Women / Colive + Area & Budget Filters */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "ALL", label: "All PGs" },
              { id: "MEN", label: "Men's PG" },
              { id: "WOMEN", label: "Women's PG" },
              { id: "COLIVE", label: "Co-Live" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setGenderFilter(tab.id as GenderFilter)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  genderFilter === tab.id
                    ? "bg-[#5E6B52] text-white"
                    : "bg-[#D5D4CC]/40 text-[#18181B] hover:bg-[#D5D4CC]/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={areaQuery}
              onChange={(e) => setAreaQuery(e.target.value)}
              placeholder="Search area (e.g. HSR, Koramangala)"
              className="rounded-lg border border-[#D5D4CC] bg-white/80 px-3 py-1.5 text-xs text-[#18181B]"
            />
            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="rounded-lg border border-[#D5D4CC] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#18181B]"
            >
              <option value={20000}>Any Budget</option>
              <option value={9000}>Up to ₹9,000</option>
              <option value={12000}>Up to ₹12,000</option>
            </select>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          {filteredPgs.map((pg) => (
            <div
              key={pg.id}
              className="rounded-2xl border border-[#D5D4CC] bg-[#DFDFD6]/30 p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded bg-[#5E6B52] px-2 py-0.5 text-xs font-semibold text-white">
                    {pg.genderType} PG
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-[#18181B]">{pg.name}</h2>
                  <p className="text-sm text-[#57534E]">
                    {pg.area} &bull; {pg.crowd}
                  </p>
                </div>
                {pg.liveViewers >= 2 && (
                  <span className="rounded-full bg-[#5E6B52] px-3 py-1 text-xs font-semibold text-[#EAEAE3]">
                    {pg.liveViewers} people viewing now
                  </span>
                )}
              </div>

              <div className="mt-5 grid gap-3 rounded-xl border border-[#D5D4CC] bg-[#EAEAE3] p-4 sm:grid-cols-5">
                <div>
                  <p className="text-xs text-[#57534E]">Monthly Rent</p>
                  <p className="text-base font-bold text-[#18181B]">
                    ₹{pg.monthlyRent.toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#57534E]">Security Deposit</p>
                  <p className="text-base font-bold text-[#18181B]">
                    ₹{pg.securityDeposit.toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#57534E]">Registration Fee</p>
                  <p className="text-base font-bold text-[#18181B]">
                    ₹{pg.registrationFee.toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#57534E]">Notice Period</p>
                  <p className="text-base font-bold text-[#18181B]">{pg.noticePeriodDays} Days</p>
                </div>
                <div>
                  <p className="text-xs text-[#57534E]">Lock-in</p>
                  <p className="text-base font-bold text-[#18181B]">{pg.lockInMonths} Months</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                <div className="w-full sm:max-w-xs">
                  <label className="block text-xs font-semibold text-[#18181B]">
                    {pg.beds.length} Vacant {pg.beds.length === 1 ? "Bed" : "Beds"} — Select Exact Bed:
                  </label>
                  <select
                    value={selectedBeds[pg.id] ?? pg.beds[0]?.id}
                    onChange={(e) =>
                      setSelectedBeds((prev) => ({ ...prev, [pg.id]: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white/80 px-3 py-2 text-xs font-medium text-[#18181B]"
                  >
                    {pg.beds.map((bed) => (
                      <option key={bed.id} value={bed.id}>
                        {bed.label}
                      </option>
                    ))}
                  </select>
                </div>
                {requestedId === pg.id ? (
                  <span className="rounded-lg bg-[#5E6B52]/20 px-4 py-2 text-xs font-semibold text-[#18181B]">
                    Booking request sent! (24-hr confirmation)
                  </span>
                ) : (
                  <button
                    onClick={() => setRequestedId(pg.id)}
                    className="rounded-lg bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-[#EAEAE3] hover:bg-[#3b3837]"
                  >
                    Request to Book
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
