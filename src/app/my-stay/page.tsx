"use client";

import { useState } from "react";
import Link from "next/link";
import { DEMO_SEEKER_STAY } from "@/lib/demo-data";
import { LogoutButton } from "@/components/LogoutButton";

interface InvoiceItem {
  id: string;
  billingMonth: string;
  dueDate: string;
  amount: number;
  status: "PAID" | "UNPAID";
  paymentMode: string | null;
  paidAt: string | null;
  receiptNo: string | null;
}

interface TicketItem {
  id: string;
  category: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
}

export default function MyStayPage() {
  const stay = DEMO_SEEKER_STAY;
  const [invoices, setInvoices] = useState<InvoiceItem[]>(stay.invoices);
  const [tickets, setTickets] = useState<TicketItem[]>([
    {
      id: "TKT-104",
      category: "WIFI",
      description: "Floor 1 router speed drops after 10 PM.",
      status: "IN_PROGRESS",
      createdAt: "08 Dec 2026",
    },
  ]);
  const [category, setCategory] = useState("WIFI");
  const [description, setDescription] = useState("");
  const [noticeSubmitted, setNoticeSubmitted] = useState(false);

  const handlePayRent = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: "PAID",
              paymentMode: "UPI",
              paidAt: "Today",
              receiptNo: `RCPT-RS-${Math.floor(10000 + Math.random() * 90000)}`,
            }
          : inv
      )
    );
  };

  const handleDownloadReceipt = (inv: InvoiceItem) => {
    const content = [
      "ROOMSURE RENT RECEIPT",
      "=====================",
      `Receipt No : ${inv.receiptNo ?? "N/A"}`,
      `Invoice ID : ${inv.id}`,
      `Property   : ${stay.propertyName} (${stay.area})`,
      `Bed        : ${stay.bedLabel}`,
      `Month      : ${inv.billingMonth}`,
      `Amount     : INR ${inv.amount.toLocaleString("en-IN")}`,
      `Mode       : ${inv.paymentMode ?? "N/A"}`,
      `Paid On    : ${inv.paidAt ?? "N/A"}`,
      "Status     : PAID",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inv.receiptNo ?? inv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 3) return;
    setTickets((prev) => [
      {
        id: `TKT-${Math.floor(200 + Math.random() * 799)}`,
        category,
        description: description.trim(),
        status: "OPEN",
        createdAt: "Today",
      },
      ...prev,
    ]);
    setDescription("");
  };

  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
      <header className="border-b border-[#D5D4CC] bg-white px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/stays" className="text-xs font-semibold text-[#5E6B52] hover:underline">
              &larr; Browse Stays
            </Link>
            <h1 className="font-display text-lg font-semibold text-[#18181B]">
              My PG, Rents &amp; Receipts
            </h1>
          </div>
          <LogoutButton />
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {/* Current Stay Summary */}
        <section className="rounded-2xl border border-[#D5D4CC] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-[#5E6B52]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5E6B52]">
                Active Tenancy
              </span>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#18181B]">
                {stay.propertyName}
              </h2>
              <p className="text-xs text-[#57534E]">
                {stay.area} • {stay.bedLabel}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#57534E]">Monthly Rent</p>
              <p className="text-2xl font-bold text-[#18181B]">
                &#8377;{stay.monthlyRent.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#EAEAE3] pt-4 text-xs sm:grid-cols-4">
            <div>
              <p className="text-[#57534E]">Move-in Date</p>
              <p className="mt-0.5 font-semibold">{stay.moveInDate}</p>
            </div>
            <div>
              <p className="text-[#57534E]">Security Deposit Held</p>
              <p className="mt-0.5 font-semibold">
                &#8377;{stay.securityDepositPaid.toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-[#57534E]">Notice Period</p>
              <p className="mt-0.5 font-semibold">{stay.noticePeriodDays} Days</p>
            </div>
            <div>
              <p className="text-[#57534E]">Warden Contact</p>
              <p className="mt-0.5 font-semibold">{stay.wardenName}</p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end border-t border-[#EAEAE3] pt-4">
            {noticeSubmitted ? (
              <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                Move-out notice submitted ({stay.noticePeriodDays}-day notice active)
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setNoticeSubmitted(true)}
                className="cursor-pointer rounded-xl border border-[#D5D4CC] px-3.5 py-1.5 text-xs font-semibold text-[#57534E] transition-colors hover:border-red-300 hover:text-red-700"
              >
                Submit Move-Out Notice
              </button>
            )}
          </div>
        </section>

        {/* Booking Requests & Status */}
        <section className="rounded-2xl border border-[#D5D4CC] bg-white p-6 shadow-xs">
          <h3 className="font-display text-lg font-semibold text-[#18181B]">
            Booking Requests &amp; Status
          </h3>
          <p className="mt-1 text-xs text-[#57534E]">
            Track your PG booking requests and 24-hour owner confirmation windows.
          </p>

          <div className="mt-4 divide-y divide-[#EAEAE3]">
            {stay.bookings.map((bk) => (
              <div
                key={bk.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-[#18181B]">{bk.propertyName}</p>
                  <p className="text-xs text-[#57534E]">
                    {bk.id} • {bk.bedLabel} • Check-in {bk.checkInDate}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {bk.expiresIn && (
                    <span className="text-[11px] font-medium text-amber-700">
                      {bk.expiresIn}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      bk.status === "CONFIRMED"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {bk.status === "CONFIRMED" ? "CONFIRMED" : "PENDING CONFIRMATION"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Rent Invoices & Receipts */}
        <section className="rounded-2xl border border-[#D5D4CC] bg-white p-6 shadow-xs">
          <h3 className="font-display text-lg font-semibold text-[#18181B]">
            Rent Invoices &amp; Receipts
          </h3>
          <p className="mt-1 text-xs text-[#57534E]">
            Pay due rent via UPI or download receipts for any completed payment.
          </p>

          <div className="mt-4 divide-y divide-[#EAEAE3]">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[#18181B]">{inv.billingMonth}</p>
                  <p className="text-xs text-[#57534E]">
                    Invoice {inv.id} • Due {inv.dueDate}
                    {inv.receiptNo ? ` • Receipt ${inv.receiptNo}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#18181B]">
                    &#8377;{inv.amount.toLocaleString("en-IN")}
                  </span>
                  {inv.status === "PAID" ? (
                    <>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                        PAID ({inv.paymentMode})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDownloadReceipt(inv)}
                        className="cursor-pointer rounded-lg border border-[#D5D4CC] px-2.5 py-1 text-xs font-semibold text-[#18181B] hover:bg-[#F5F5F0]"
                      >
                        Download Receipt
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePayRent(inv.id)}
                      className="cursor-pointer rounded-lg bg-[#5E6B52] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4A5540]"
                    >
                      Pay Now (UPI)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Maintenance & Support Tickets */}
        <section className="rounded-2xl border border-[#D5D4CC] bg-white p-6 shadow-xs">
          <h3 className="font-display text-lg font-semibold text-[#18181B]">
            Maintenance &amp; Support Tickets
          </h3>
          <form onSubmit={handleCreateTicket} className="mt-4 flex flex-wrap gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-[#D5D4CC] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#5E6B52]"
            >
              <option value="WIFI">Wi-Fi</option>
              <option value="PLUMBING">Plumbing</option>
              <option value="ELECTRICITY">Electricity</option>
              <option value="HOUSEKEEPING">Housekeeping</option>
              <option value="OTHER">Other</option>
            </select>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue..."
              className="min-w-[220px] flex-1 rounded-xl border border-[#D5D4CC] px-3.5 py-2 text-xs outline-none focus:border-[#5E6B52]"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-[#18181B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5E6B52]"
            >
              Raise Ticket
            </button>
          </form>

          <div className="mt-4 divide-y divide-[#EAEAE3]">
            {tickets.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#18181B]">
                    {t.id} • {t.category}
                  </p>
                  <p className="text-xs text-[#57534E]">{t.description}</p>
                </div>
                <span className="rounded-full bg-[#DFDFD6] px-2.5 py-0.5 text-[11px] font-semibold text-[#18181B]">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
