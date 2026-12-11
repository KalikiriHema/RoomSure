"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/LogoutButton";

type Tab = "queue" | "beds" | "payments" | "rules" | "payouts" | "wardens";

const MOCK_PROPERTIES = [
  { id: "pg-1", name: "Sri Sai Men's PG (Koramangala)" },
  { id: "pg-2", name: "Sri Sai Women's PG (HSR Layout)" },
];

const INITIAL_REQUESTS = [
  {
    id: "req-1",
    bedId: "b6",
    seeker: "Rahul Sharma",
    phone: "9876500001",
    bed: "Floor 2 • Room 204 • Bed B",
    rent: "₹8,500/mo",
    expiresIn: "22h 15m left",
  },
  {
    id: "req-2",
    bedId: "b4",
    seeker: "Karthik Nair",
    phone: "9876500002",
    bed: "Floor 1 • Room 102 • Bed B",
    rent: "₹9,000/mo",
    expiresIn: "18h 40m left",
  },
];

interface BedItem {
  id: string;
  label: string;
  status: "AVAILABLE" | "OCCUPIED" | "NOTICE_PERIOD" | "BLOCKED";
  tenant?: { name: string; phone: string; joinDate: string; lockInEnd: string };
}

const INITIAL_FLOORS: { floor: string; rooms: { room: string; beds: BedItem[] }[] }[] = [
  {
    floor: "Floor 1",
    rooms: [
      {
        room: "Room 101 (2-Sharing)",
        beds: [
          {
            id: "b1",
            label: "Bed A",
            status: "OCCUPIED",
            tenant: { name: "Amit Verma", phone: "9876543210", joinDate: "01 Oct 2026", lockInEnd: "01 Jan 2027" },
          },
          { id: "b2", label: "Bed B", status: "AVAILABLE" },
        ],
      },
      {
        room: "Room 102 (2-Sharing)",
        beds: [
          {
            id: "b3",
            label: "Bed A",
            status: "NOTICE_PERIOD",
            tenant: { name: "Suresh Reddy", phone: "9876543211", joinDate: "15 Aug 2026", lockInEnd: "Completed" },
          },
          { id: "b4", label: "Bed B", status: "AVAILABLE" },
        ],
      },
    ],
  },
  {
    floor: "Floor 2",
    rooms: [
      {
        room: "Room 204 (2-Sharing)",
        beds: [
          { id: "b5", label: "Bed A", status: "BLOCKED" },
          { id: "b6", label: "Bed B", status: "AVAILABLE" },
        ],
      },
    ],
  },
];

const INITIAL_INVOICES = [
  { id: "inv-1", name: "Amit Verma", room: "Room 101 • Bed A", amount: 8500, phone: "919876543210", paid: false },
  { id: "inv-2", name: "Suresh Reddy", room: "Room 102 • Bed A", amount: 9000, phone: "919876543211", paid: false },
  { id: "inv-3", name: "Vikram Patel", room: "Room 201 • Bed A", amount: 8500, phone: "919876543212", paid: true },
];

export default function DashboardPage() {
  const [isDemo, setIsDemo] = useState(false);
  useEffect(() => {
    queueMicrotask(() => {
      setIsDemo(new URLSearchParams(window.location.search).get("demo") === "true");
    });
  }, []);

  const [selectedProperty, setSelectedProperty] = useState(MOCK_PROPERTIES[0].id);
  const [activeTab, setActiveTab] = useState<Tab>("beds");
  const [userRole, setUserRole] = useState<"OWNER" | "WARDEN">("OWNER");

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user?.role === "WARDEN") {
          setUserRole("WARDEN");
        }
      })
      .catch(() => {});
  }, []);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [floors, setFloors] = useState(INITIAL_FLOORS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [paymentFilter, setPaymentFilter] = useState<"unpaid" | "paid">("unpaid");

  if (!isDemo) {
    return (
      <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
        <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <Link href="/" className="text-sm hover:text-white">
              &larr; Home
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#EAEAE3]">Owner / Warden Dashboard</span>
              <LogoutButton className="cursor-pointer rounded-lg border border-[#EAEAE3]/30 bg-white/10 px-3 py-1 text-xs font-medium text-[#EAEAE3] transition-colors hover:bg-white/20 hover:text-white" />
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
          <h1 className="text-2xl font-bold text-[#18181B]">No properties registered yet</h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Add your first property with live-camera photos to manage beds and monthly rent.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/dashboard/register"
              className="rounded-lg bg-[#5E6B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#18181B]"
            >
              Register Property (Live Camera)
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleConfirmRequest = (req: (typeof INITIAL_REQUESTS)[number]) => {
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setFloors((prev) =>
      prev.map((f) => ({
        ...f,
        rooms: f.rooms.map((r) => ({
          ...r,
          beds: r.beds.map((b) =>
            b.id === req.bedId
              ? {
                  ...b,
                  status: "OCCUPIED",
                  tenant: {
                    name: req.seeker,
                    phone: req.phone,
                    joinDate: "Today",
                    lockInEnd: "3 Months",
                  },
                }
              : b
          ),
        })),
      }))
    );
  };

  const handleRejectRequest = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const toggleQuickBlock = (bedId: string) => {
    setFloors((prev) =>
      prev.map((f) => ({
        ...f,
        rooms: f.rooms.map((r) => ({
          ...r,
          beds: r.beds.map((b) =>
            b.id === bedId
              ? { ...b, status: b.status === "AVAILABLE" ? "BLOCKED" : b.status === "BLOCKED" ? "AVAILABLE" : b.status }
              : b
          ),
        })),
      }))
    );
  };

  const markCashPaid = (id: string) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, paid: true } : inv)));
  };

  const filteredInvoices = invoices.filter((inv) => (paymentFilter === "paid" ? inv.paid : !inv.paid));

  const allBeds = floors.flatMap((f) => f.rooms.flatMap((r) => r.beds));
  const occupiedCount = allBeds.filter((b) => b.status === "OCCUPIED" || b.status === "NOTICE_PERIOD").length;
  const collectedRent = invoices.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0);
  const pendingRent = invoices.filter((i) => !i.paid).reduce((sum, i) => sum + i.amount, 0);

  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
      <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsDemo(false);
                window.history.replaceState(null, "", "/dashboard");
              }}
              className="text-sm hover:text-white"
            >
              &larr; Exit Demo
            </button>
            <h1 className="text-lg font-bold text-white">Owner / Warden Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              className="rounded-lg border border-[#DFDFD6] bg-[#18181B] px-3 py-1.5 text-sm text-[#EAEAE3]"
            >
              {MOCK_PROPERTIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <LogoutButton className="cursor-pointer rounded-lg border border-[#EAEAE3]/30 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#EAEAE3] transition-colors hover:bg-white/20 hover:text-white" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {/* Top KPI Summary Strip */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/30 p-4">
            <p className="text-xs font-semibold uppercase text-[#57534E]">Occupancy</p>
            <p className="mt-1 text-xl font-extrabold text-[#18181B]">
              {occupiedCount} / {allBeds.length} Beds
            </p>
          </div>
          <div className="rounded-xl border border-[#D5D4CC] bg-[#D5D4CC]/25 p-4">
            <p className="text-xs font-semibold uppercase text-[#57534E]">Pending Requests</p>
            <p className="mt-1 text-xl font-extrabold text-[#5E6B52]">
              {requests.length} Action Needed
            </p>
          </div>
          <div className="rounded-xl border border-[#D5D4CC] bg-[#57534E]/20 p-4">
            <p className="text-xs font-semibold uppercase text-[#57534E]">This Month&apos;s Rent</p>
            <p className="mt-1 text-xl font-extrabold text-[#18181B]">
              ₹{collectedRent.toLocaleString("en-IN")}{" "}
              <span className="text-xs font-medium text-[#57534E]">
                / ₹{(collectedRent + pendingRent).toLocaleString("en-IN")}
              </span>
            </p>
          </div>
        </div>

        {/* Role-Based Mobile-First Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5D4CC]/50 pb-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "queue", label: `Action Queue (${requests.length})`, wardenAllowed: true },
              { id: "beds", label: "Floors, Rooms & Beds", wardenAllowed: true },
              { id: "payments", label: "Payments", wardenAllowed: true },
              { id: "rules", label: "Billing & Rules", wardenAllowed: false },
              { id: "payouts", label: "Bank & Payouts", wardenAllowed: false },
              { id: "wardens", label: "Wardens", wardenAllowed: false },
            ]
              .filter((tab) => userRole === "OWNER" || tab.wardenAllowed)
              .map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-[#5E6B52] text-white"
                  : "bg-[#D5D4CC]/30 text-[#18181B] hover:bg-[#D5D4CC]/50"
              }`}
            >
              {tab.label}
            </button>
          ))}
          </div>
          <span className="rounded-full bg-[#5E6B52]/10 px-3 py-1 text-xs font-semibold text-[#5E6B52]">
            {userRole === "WARDEN" ? "Building Warden (Assigned Building)" : "Property Owner"}
          </span>
        </div>

        {/* Tab 1: 24-hr Request-to-Book Queue */}
        {activeTab === "queue" && (
          <div className="mt-6 space-y-4">
            {requests.length === 0 ? (
              <p className="rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/25 p-6 text-center text-sm text-[#57534E]">
                No pending booking requests.
              </p>
            ) : (
              requests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/30 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-bold text-[#18181B]">{req.seeker}</p>
                    <p className="text-sm text-[#57534E]">
                      {req.bed} &bull; {req.rent}
                    </p>
                    <span className="mt-1 inline-block text-xs font-semibold text-[#5E6B52]">
                      Expires in {req.expiresIn}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleConfirmRequest(req)}
                      className="rounded-lg bg-[#5E6B52] px-4 py-2 text-sm font-semibold text-white hover:bg-[#18181B]"
                    >
                      Confirm &amp; Allocate
                    </button>
                    <button
                      onClick={() => handleRejectRequest(req.id)}
                      className="rounded-lg border border-[#57534E] px-4 py-2 text-sm font-medium text-[#18181B] hover:bg-[#D5D4CC]/30"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Hierarchical Floor -> Room -> Bed + Resident Details */}
        {activeTab === "beds" && (
          <div className="mt-6 space-y-6">
            <p className="text-sm text-[#57534E]">
              Tap any <strong>Available</strong> bed to Quick-Block it for a walk-in customer.
            </p>
            {floors.map((floorObj) => (
              <div key={floorObj.floor} className="rounded-2xl border border-[#D5D4CC] bg-[#DFDFD6]/25 p-5">
                <h2 className="text-base font-bold text-[#5E6B52]">{floorObj.floor}</h2>
                <div className="mt-4 space-y-4">
                  {floorObj.rooms.map((roomObj) => (
                    <div key={roomObj.room} className="rounded-xl border border-[#D5D4CC]/60 bg-[#EAEAE3] p-4">
                      <h3 className="text-sm font-bold text-[#18181B]">{roomObj.room}</h3>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {roomObj.beds.map((bed) => (
                          <button
                            key={bed.id}
                            onClick={() => toggleQuickBlock(bed.id)}
                            className={`rounded-xl border p-3.5 text-left transition-transform active:scale-95 ${
                              bed.status === "AVAILABLE"
                                ? "border-[#5E6B52]/40 bg-white/80 text-[#18181B]"
                                : bed.status === "OCCUPIED"
                                ? "border-[#18181B]/40 bg-[#D5D4CC]/35 text-[#18181B]"
                                : bed.status === "NOTICE_PERIOD"
                                ? "border-[#5E6B52] bg-[#DFDFD6]/50 text-[#18181B]"
                                : "border-[#18181B] bg-[#18181B] text-[#EAEAE3]"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold">{bed.label}</span>
                              <span className="text-xs font-semibold uppercase">
                                {bed.status.replace("_", " ")}
                              </span>
                            </div>
                            {bed.tenant && (
                              <div className="mt-2 border-t border-[#18181B]/15 pt-2 text-xs text-[#57534E]">
                                <p className="font-semibold text-[#18181B]">
                                  {bed.tenant.name} &bull; {bed.tenant.phone}
                                </p>
                                <p>
                                  Joined: {bed.tenant.joinDate} &bull; Lock-in: {bed.tenant.lockInEnd}
                                </p>
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Paid vs. Not Paid Tracker */}
        {activeTab === "payments" && (
          <div className="mt-6">
            <div className="mb-4 flex gap-2">
              <button
                onClick={() => setPaymentFilter("unpaid")}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                  paymentFilter === "unpaid" ? "bg-[#5E6B52] text-white" : "bg-[#D5D4CC]/30 text-[#18181B]"
                }`}
              >
                Not Paid ({invoices.filter((i) => !i.paid).length})
              </button>
              <button
                onClick={() => setPaymentFilter("paid")}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                  paymentFilter === "paid" ? "bg-[#5E6B52] text-white" : "bg-[#D5D4CC]/30 text-[#18181B]"
                }`}
              >
                Paid ({invoices.filter((i) => i.paid).length})
              </button>
            </div>

            <div className="space-y-3">
              {filteredInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/30 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-bold text-[#18181B]">
                      {inv.name} <span className="text-sm font-normal text-[#57534E]">({inv.room})</span>
                    </p>
                    <p className="text-sm font-semibold text-[#5E6B52]">
                      ₹{inv.amount.toLocaleString("en-IN")}
                    </p>
                  </div>
                  {!inv.paid && (
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`https://wa.me/${inv.phone}?text=${encodeURIComponent(
                          `Hi ${inv.name}, your monthly rent of ₹${inv.amount} is due. Please pay online via Roomsure.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-[#5E6B52] px-3 py-1.5 text-xs font-semibold text-[#5E6B52] hover:bg-[#5E6B52]/10"
                      >
                        1-Tap WhatsApp Link
                      </a>
                      <button
                        onClick={() => markCashPaid(inv.id)}
                        className="rounded-lg bg-[#18181B] px-3 py-1.5 text-xs font-semibold text-[#EAEAE3] hover:bg-[#3b3837]"
                      >
                        Mark Paid (Cash)
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: OWNER BILLING & RULES */}
        {activeTab === "rules" && (
          <div className="rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/25 p-5">
            <h2 className="text-lg font-bold text-[#18181B]">
              Property Billing &amp; Stay Rules
            </h2>
            <p className="mt-1 text-xs text-[#57534E]">
              Owner-only settings. These terms are shown upfront to guests before they book.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Security Deposit (₹)
                </label>
                <input
                  type="number"
                  defaultValue={15000}
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Registration Fee (₹)
                </label>
                <input
                  type="number"
                  defaultValue={1000}
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Lock-in Period (Months)
                </label>
                <input
                  type="number"
                  defaultValue={3}
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Notice Period (Days)
                </label>
                <input
                  type="number"
                  defaultValue={30}
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Billing Cycle Reset Day
                </label>
                <select
                  defaultValue="1"
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                >
                  <option value="1">1st of every month</option>
                  <option value="5">5th of every month</option>
                  <option value="10">10th of every month</option>
                  <option value="join">Tenant Join Date</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Grace Period (Days)
                </label>
                <input
                  type="number"
                  defaultValue={5}
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
            </div>
            <div className="mt-5">
              <button
                type="button"
                className="rounded-lg bg-[#5E6B52] px-5 py-2 text-sm font-semibold text-white hover:bg-[#18181B]"
              >
                Save Billing Rules
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: OWNER BANK & PAYOUTS */}
        {activeTab === "payouts" && (
          <div className="rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/25 p-5">
            <h2 className="text-lg font-bold text-[#18181B]">
              Bank Account &amp; Payouts
            </h2>
            <p className="mt-1 text-xs text-[#57534E]">
              All online bookings and monthly rent payments settle directly to your verified bank account. Building Wardens cannot view or edit this section.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sri Sai Hospitality"
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Account Number
                </label>
                <input
                  type="text"
                  placeholder="Enter bank account number"
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  IFSC Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. HDFC0001234"
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  UPI ID (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. srisai@okhdfcbank"
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
            </div>
            <div className="mt-5">
              <button
                type="button"
                className="rounded-lg bg-[#5E6B52] px-5 py-2 text-sm font-semibold text-white hover:bg-[#18181B]"
              >
                Save Payout Details
              </button>
            </div>
          </div>
        )}

        {/* TAB 6: BUILDING WARDENS */}
        {activeTab === "wardens" && (
          <div className="rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/25 p-5">
            <h2 className="text-lg font-bold text-[#18181B]">
              Assign Building Wardens
            </h2>
            <p className="mt-1 text-xs text-[#57534E]">
              Wardens can approve 24-hr requests, allocate beds, upload live-camera photos, and mark cash payments for their assigned building only.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Warden Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Kumar"
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">
                  Assigned Building
                </label>
                <select className="mt-1 w-full rounded-lg border border-[#D5D4CC] bg-white px-3 py-2 text-sm text-[#18181B]">
                  {MOCK_PROPERTIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-5">
              <button
                type="button"
                className="rounded-lg bg-[#5E6B52] px-5 py-2 text-sm font-semibold text-white hover:bg-[#18181B]"
              >
                Assign Warden
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
