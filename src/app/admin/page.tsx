"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/LogoutButton";

type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED";
type PayoutStatus = "HELD" | "RELEASED";
type AuditCategory = "ALL" | "VERIFICATION" | "PAYOUT" | "SYSTEM";

interface PropertyVerification {
  id: string;
  name: string;
  type: "Apartment" | "Hotel" | "Short Stay";
  owner: string;
  city: string;
  submittedAt: string;
  documents: string[];
  status: VerificationStatus;
}

interface PayoutItem {
  id: string;
  hostName: string;
  propertyName: string;
  amountUsd: number;
  scheduledDate: string;
  holdReason: string;
  status: PayoutStatus;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  category: Exclude<AuditCategory, "ALL">;
  action: string;
  target: string;
  hash: string;
}

const INITIAL_VERIFICATIONS: PropertyVerification[] = [
  {
    id: "PROP-1042",
    name: "Sri Sai Men's PG",
    type: "Apartment",
    owner: "Suresh Reddy",
    city: "Bengaluru, KA",
    submittedAt: "2026-12-09 09:14 IST",
    documents: ["Live_Camera_Photos.zip", "Owner_KYC.pdf"],
    status: "PENDING",
  },
  {
    id: "PROP-1043",
    name: "GreenView Boutique Hotel",
    type: "Hotel",
    owner: "Ananya Rao",
    city: "Hyderabad, TS",
    submittedAt: "2026-12-09 11:02 IST",
    documents: ["Live_Camera_Photos.zip", "GST_Registration.pdf"],
    status: "PENDING",
  },
  {
    id: "PROP-1039",
    name: "Oakhaven Loft #4B",
    type: "Short Stay",
    owner: "Nadia Al-Mansoor",
    city: "Portland, OR",
    submittedAt: "2026-12-08 17:45 UTC",
    documents: ["Lease_Authorization.pdf"],
    status: "APPROVED",
  },
];

const INITIAL_PAYOUTS: PayoutItem[] = [
  {
    id: "PAY-8821",
    hostName: "Marcus Thorne",
    propertyName: "Cedar & Stone Boutique Hotel",
    amountUsd: 4820,
    scheduledDate: "2026-12-10",
    holdReason: "Pending hospitality license verification",
    status: "HELD",
  },
  {
    id: "PAY-8819",
    hostName: "Elena Vance",
    propertyName: "Terra Courtyard Residences",
    amountUsd: 2150,
    scheduledDate: "2026-12-10",
    holdReason: "New host 7-day escrow hold",
    status: "HELD",
  },
  {
    id: "PAY-8804",
    hostName: "Nadia Al-Mansoor",
    propertyName: "Oakhaven Loft #4B",
    amountUsd: 1340,
    scheduledDate: "2026-12-09",
    holdReason: "Cleared by automated risk check",
    status: "RELEASED",
  },
];

const INITIAL_AUDIT_LOG: AuditEntry[] = [
  {
    id: "AUD-9004",
    timestamp: "2026-12-09 14:52:10 UTC",
    actor: "superadmin@roomsure.io",
    category: "VERIFICATION",
    action: "APPROVED_PROPERTY",
    target: "PROP-1039 (Oakhaven Loft #4B)",
    hash: "0x8f4c...3a91",
  },
  {
    id: "AUD-9003",
    timestamp: "2026-12-09 13:20:44 UTC",
    actor: "system-escrow-engine",
    category: "PAYOUT",
    action: "PLACED_ESCROW_HOLD",
    target: "PAY-8821 ($4,820.00)",
    hash: "0x4b19...e720",
  },
  {
    id: "AUD-9002",
    timestamp: "2026-12-09 11:05:18 UTC",
    actor: "superadmin@roomsure.io",
    category: "SYSTEM",
    action: "ROTATED_AUDIT_SIGNING_KEY",
    target: "KMS-KEY-2026-Q4",
    hash: "0x1d7a...9c04",
  },
];

function formatUtcNow(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
}

function shortHash(seed: string): string {
  let acc = 0;
  for (let i = 0; i < seed.length; i += 1) {
    acc = (acc * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const hex = acc.toString(16).padStart(8, "0");
  return `0x${hex.slice(0, 4)}...${hex.slice(4, 8)}`;
}

export default function SuperAdminPage() {
  const [verifications, setVerifications] = useState<PropertyVerification[]>(
    INITIAL_VERIFICATIONS
  );
  const [payouts, setPayouts] = useState<PayoutItem[]>(INITIAL_PAYOUTS);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(INITIAL_AUDIT_LOG);
  const [auditFilter, setAuditFilter] = useState<AuditCategory>("ALL");

  const pendingCount = useMemo(
    () => verifications.filter((v) => v.status === "PENDING").length,
    [verifications]
  );
  const heldTotalUsd = useMemo(
    () =>
      payouts
        .filter((p) => p.status === "HELD")
        .reduce((sum, p) => sum + p.amountUsd, 0),
    [payouts]
  );
  const filteredAudit = useMemo(() => {
    if (auditFilter === "ALL") return auditLog;
    return auditLog.filter((entry) => entry.category === auditFilter);
  }, [auditFilter, auditLog]);

  function appendAudit(
    category: Exclude<AuditCategory, "ALL">,
    action: string,
    target: string
  ) {
    const timestamp = formatUtcNow();
    const id = `AUD-${9000 + auditLog.length + 1}`;
    const entry: AuditEntry = {
      id,
      timestamp,
      actor: "superadmin@roomsure.io",
      category,
      action,
      target,
      hash: shortHash(`${id}-${timestamp}-${action}-${target}`),
    };
    setAuditLog((prev) => [entry, ...prev]);
  }

  function handleVerification(id: string, nextStatus: VerificationStatus) {
    const targetItem = verifications.find((v) => v.id === id);
    if (!targetItem || targetItem.status === nextStatus) return;

    setVerifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );
    appendAudit(
      "VERIFICATION",
      nextStatus === "APPROVED" ? "APPROVED_PROPERTY" : "REJECTED_PROPERTY",
      `${targetItem.id} (${targetItem.name})`
    );
  }

  function handlePayoutToggle(id: string) {
    const targetPayout = payouts.find((p) => p.id === id);
    if (!targetPayout) return;

    const nextStatus: PayoutStatus =
      targetPayout.status === "HELD" ? "RELEASED" : "HELD";

    setPayouts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: nextStatus,
              holdReason:
                nextStatus === "RELEASED"
                  ? "Manually released by Super Admin"
                  : "Manually placed on hold by Super Admin",
            }
          : item
      )
    );

    appendAudit(
      "PAYOUT",
      nextStatus === "RELEASED" ? "RELEASED_PAYOUT" : "HELD_PAYOUT",
      `${targetPayout.id} ($${targetPayout.amountUsd.toLocaleString()})`
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "#EAEAE3", color: "#18181B" }}
    >
      {/* Top Bar */}
      <header
        className="border-b px-6 py-4"
        style={{
          backgroundColor: "#18181B",
          borderColor: "#57534E",
          color: "#EAEAE3",
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold tracking-wider"
              style={{ backgroundColor: "#5E6B52", color: "#EAEAE3" }}
            >
              RS
            </span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight">
                  Roomsure Super Admin
                </h1>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                  style={{ backgroundColor: "#57534E", color: "#EAEAE3" }}
                >
                  Moderation &amp; Audit
                </span>
              </div>
              <p className="text-xs" style={{ color: "#DFDFD6" }}>
                Platform-wide property verification, payout escrow controls, and
                immutable audit trail
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LogoutButton className="cursor-pointer rounded-md border border-[#DFDFD6]/40 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#EAEAE3] transition-opacity hover:bg-white/20" />
            <Link
              href="/dashboard"
              className="rounded-md border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-85"
              style={{ borderColor: "#DFDFD6", color: "#EAEAE3" }}
            >
              Host Dashboard
            </Link>
            <Link
              href="/"
              className="rounded-md px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#5E6B52", color: "#EAEAE3" }}
            >
              Back to Marketplace
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        {/* Summary KPI Strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div
            className="rounded-xl border p-5 shadow-sm"
            style={{
              backgroundColor: "#DDD6CD",
              borderColor: "#DFDFD6",
            }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#57534E" }}
            >
              Pending Verifications
            </p>
            <p className="mt-2 text-3xl font-bold" style={{ color: "#18181B" }}>
              {pendingCount}
            </p>
            <p className="mt-1 text-xs" style={{ color: "#D5D4CC" }}>
              Properties awaiting compliance sign-off
            </p>
          </div>

          <div
            className="rounded-xl border p-5 shadow-sm"
            style={{
              backgroundColor: "#DDD6CD",
              borderColor: "#DFDFD6",
            }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#57534E" }}
            >
              Payouts Currently Held
            </p>
            <p className="mt-2 text-3xl font-bold" style={{ color: "#5E6B52" }}>
              ${heldTotalUsd.toLocaleString()}
            </p>
            <p className="mt-1 text-xs" style={{ color: "#D5D4CC" }}>
              Escrow funds gated by verification or risk rules
            </p>
          </div>

          <div
            className="rounded-xl border p-5 shadow-sm"
            style={{
              backgroundColor: "#DDD6CD",
              borderColor: "#DFDFD6",
            }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "#57534E" }}
            >
              Immutable Audit Events
            </p>
            <p className="mt-2 text-3xl font-bold" style={{ color: "#18181B" }}>
              {auditLog.length}
            </p>
            <p className="mt-1 text-xs" style={{ color: "#D5D4CC" }}>
              Append-only cryptographic event ledger
            </p>
          </div>
        </section>

        {/* Property Verification Queue + Payout Controls */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Property Verification Queue */}
          <section
            className="rounded-xl border p-6 shadow-sm"
            style={{
              backgroundColor: "#DDD6CD",
              borderColor: "#DFDFD6",
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2
                  className="text-base font-semibold"
                  style={{ color: "#18181B" }}
                >
                  Property Verification Queue
                </h2>
                <p className="text-xs" style={{ color: "#57534E" }}>
                  Review ownership deeds, licenses, and safety documents
                </p>
              </div>
              <span
                className="rounded-full px-2.5 py-1 text-xs font-medium"
                style={{ backgroundColor: "#5E6B52", color: "#EAEAE3" }}
              >
                {pendingCount} Pending
              </span>
            </div>

            <div className="space-y-3">
              {verifications.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border p-4"
                  style={{
                    backgroundColor: "#EAEAE3",
                    borderColor: "#DFDFD6",
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-xs font-mono font-semibold"
                          style={{ color: "#5E6B52" }}
                        >
                          {item.id}
                        </span>
                        <span
                          className="rounded px-1.5 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: "#DFDFD6",
                            color: "#18181B",
                          }}
                        >
                          {item.type}
                        </span>
                      </div>
                      <h3
                        className="mt-1 text-sm font-semibold"
                        style={{ color: "#18181B" }}
                      >
                        {item.name}
                      </h3>
                      <p className="text-xs" style={{ color: "#57534E" }}>
                        Owner: {item.owner} &bull; {item.city}
                      </p>
                    </div>

                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      style={{
                        backgroundColor:
                          item.status === "APPROVED"
                            ? "#5E6B52"
                            : item.status === "REJECTED"
                            ? "#18181B"
                            : "#D5D4CC",
                        color: "#EAEAE3",
                      }}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {item.documents.map((doc) => (
                      <span
                        key={doc}
                        className="rounded border px-2 py-0.5 text-[11px]"
                        style={{
                          borderColor: "#D5D4CC",
                          color: "#18181B",
                          backgroundColor: "#DDD6CD",
                        }}
                      >
                        {doc}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t pt-3" style={{ borderColor: "#DFDFD6" }}>
                    <span className="text-[11px]" style={{ color: "#57534E" }}>
                      Submitted {item.submittedAt}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerification(item.id, "APPROVED")}
                        disabled={item.status === "APPROVED"}
                        className="rounded-md px-3 py-1 text-xs font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                        style={{
                          backgroundColor: "#5E6B52",
                          color: "#EAEAE3",
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerification(item.id, "REJECTED")}
                        disabled={item.status === "REJECTED"}
                        className="rounded-md border px-3 py-1 text-xs font-medium transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
                        style={{
                          borderColor: "#18181B",
                          color: "#18181B",
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Payout Hold / Release Controls */}
          <section
            className="rounded-xl border p-6 shadow-sm"
            style={{
              backgroundColor: "#DDD6CD",
              borderColor: "#DFDFD6",
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2
                  className="text-base font-semibold"
                  style={{ color: "#18181B" }}
                >
                  Payout Hold &amp; Release Controls
                </h2>
                <p className="text-xs" style={{ color: "#57534E" }}>
                  Manage escrow holds and authorize host disbursements
                </p>
              </div>
              <span
                className="rounded-full px-2.5 py-1 text-xs font-medium"
                style={{ backgroundColor: "#57534E", color: "#EAEAE3" }}
              >
                Escrow Active
              </span>
            </div>

            <div className="space-y-3">
              {payouts.map((payout) => (
                <div
                  key={payout.id}
                  className="rounded-lg border p-4"
                  style={{
                    backgroundColor: "#EAEAE3",
                    borderColor: "#DFDFD6",
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-xs font-mono font-semibold"
                          style={{ color: "#5E6B52" }}
                        >
                          {payout.id}
                        </span>
                        <span className="text-xs" style={{ color: "#57534E" }}>
                          Scheduled {payout.scheduledDate}
                        </span>
                      </div>
                      <h3
                        className="mt-1 text-sm font-semibold"
                        style={{ color: "#18181B" }}
                      >
                        {payout.hostName} &mdash; {payout.propertyName}
                      </h3>
                      <p className="mt-0.5 text-xs" style={{ color: "#57534E" }}>
                        {payout.holdReason}
                      </p>
                    </div>

                    <div className="text-right">
                      <p
                        className="text-base font-bold"
                        style={{ color: "#18181B" }}
                      >
                        ${payout.amountUsd.toLocaleString()}
                      </p>
                      <span
                        className="mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor:
                            payout.status === "HELD" ? "#5E6B52" : "#57534E",
                          color: "#EAEAE3",
                        }}
                      >
                        {payout.status}
                      </span>
                    </div>
                  </div>

                  <div
                    className="mt-3 flex items-center justify-end border-t pt-3"
                    style={{ borderColor: "#DFDFD6" }}
                  >
                    <button
                      type="button"
                      onClick={() => handlePayoutToggle(payout.id)}
                      className="rounded-md px-3.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor:
                          payout.status === "HELD" ? "#5E6B52" : "#18181B",
                        color: "#EAEAE3",
                      }}
                    >
                      {payout.status === "HELD"
                        ? "Release Payout"
                        : "Place on Hold"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Immutable Audit Log Preview */}
        <section
          className="rounded-xl border p-6 shadow-sm"
          style={{
            backgroundColor: "#DDD6CD",
            borderColor: "#DFDFD6",
          }}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="text-base font-semibold"
                style={{ color: "#18181B" }}
              >
                Immutable Audit Log Preview
              </h2>
              <p className="text-xs" style={{ color: "#57534E" }}>
                Tamper-evident append-only record of all moderation and payout
                actions
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(["ALL", "VERIFICATION", "PAYOUT", "SYSTEM"] as AuditCategory[]).map(
                (cat) => {
                  const active = auditFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAuditFilter(cat)}
                      className="rounded-md px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: active ? "#5E6B52" : "#EAEAE3",
                        color: active ? "#EAEAE3" : "#18181B",
                        border: `1px solid ${active ? "#5E6B52" : "#DFDFD6"}`,
                      }}
                    >
                      {cat}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "#DFDFD6" }}>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr
                  style={{
                    backgroundColor: "#18181B",
                    color: "#EAEAE3",
                  }}
                >
                  <th className="px-4 py-2.5 font-semibold">Event ID</th>
                  <th className="px-4 py-2.5 font-semibold">Timestamp</th>
                  <th className="px-4 py-2.5 font-semibold">Actor</th>
                  <th className="px-4 py-2.5 font-semibold">Category</th>
                  <th className="px-4 py-2.5 font-semibold">Action</th>
                  <th className="px-4 py-2.5 font-semibold">Target</th>
                  <th className="px-4 py-2.5 font-semibold">Integrity Hash</th>
                </tr>
              </thead>
              <tbody>
                {filteredAudit.map((entry, idx) => (
                  <tr
                    key={entry.id}
                    style={{
                      backgroundColor: idx % 2 === 0 ? "#EAEAE3" : "#DDD6CD",
                      borderTop: "1px solid #DFDFD6",
                    }}
                  >
                    <td
                      className="px-4 py-2.5 font-mono font-semibold"
                      style={{ color: "#5E6B52" }}
                    >
                      {entry.id}
                    </td>
                    <td className="px-4 py-2.5" style={{ color: "#57534E" }}>
                      {entry.timestamp}
                    </td>
                    <td className="px-4 py-2.5" style={{ color: "#18181B" }}>
                      {entry.actor}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className="rounded px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: "#57534E",
                          color: "#EAEAE3",
                        }}
                      >
                        {entry.category}
                      </span>
                    </td>
                    <td
                      className="px-4 py-2.5 font-mono font-medium"
                      style={{ color: "#18181B" }}
                    >
                      {entry.action}
                    </td>
                    <td className="px-4 py-2.5" style={{ color: "#18181B" }}>
                      {entry.target}
                    </td>
                    <td
                      className="px-4 py-2.5 font-mono"
                      style={{ color: "#D5D4CC" }}
                    >
                      {entry.hash}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
