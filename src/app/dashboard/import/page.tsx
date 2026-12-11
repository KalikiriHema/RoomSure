"use client";

import { useState } from "react";
import Link from "next/link";

interface TenantRow {
  room: string;
  name: string;
  phone: string;
  rent: string;
  status: string;
}

const SAMPLE_ROWS: TenantRow[] = [
  { room: "101", name: "Rohan Das", phone: "9876543210", rent: "8500", status: "Paid" },
  { room: "102", name: "Ankit Mehta", phone: "9876543211", rent: "9000", status: "Unpaid" },
];

export default function RegisterImportPage() {
  const [rows, setRows] = useState<TenantRow[]>(SAMPLE_ROWS);
  const [rawText, setRawText] = useState("");

  const handlePasteImport = () => {
    const lines = rawText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const parsed: TenantRow[] = lines.map((line) => {
      const [room = "", name = "", phone = "", rent = "0", status = "Unpaid"] = line
        .split(",")
        .map((s) => s.trim());
      return { room, name, phone, rent, status };
    });
    if (parsed.length > 0) {
      setRows((prev) => [...prev, ...parsed]);
      setRawText("");
    }
  };

  const exportCsv = () => {
    const header = "Room,Name,Phone,Rent,Status\n";
    const body = rows.map((r) => `${r.room},${r.name},${r.phone},${r.rent},${r.status}`).join("\n");
    const blob = new Blob([header + body], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "roomsure-tenants.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B]">
      <header className="border-b border-[#18181B]/20 bg-[#5E6B52] px-4 py-4 text-[#EAEAE3] sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/dashboard" className="text-sm hover:text-white">
            &larr; Back to Dashboard
          </Link>
          <button
            onClick={exportCsv}
            className="rounded-lg bg-[#DFDFD6] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#b5a18f]"
          >
            1-Click Export CSV / Excel
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-[#18181B]">Register Import (AI Draft &amp; CSV Paste)</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Paste WhatsApp/CSV tenant rows (`Room, Name, Phone, Rent, Status`) or review extracted register rows below.
        </p>

        <div className="mt-6 rounded-xl border border-[#D5D4CC] bg-[#DFDFD6]/25 p-4">
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={3}
            placeholder="201, Kiran Kumar, 9876543219, 8500, Paid"
            className="w-full rounded-lg border border-[#D5D4CC] bg-white/80 p-3 text-sm text-[#18181B]"
          />
          <button
            onClick={handlePasteImport}
            className="mt-3 rounded-lg bg-[#5E6B52] px-4 py-2 text-sm font-semibold text-white hover:bg-[#18181B]"
          >
            Add Rows to Preview
          </button>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-[#D5D4CC]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#5E6B52] text-xs uppercase text-[#EAEAE3]">
              <tr>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Rent (₹)</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5D4CC]/40 bg-white/60">
              {rows.map((r, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-3">{r.room}</td>
                  <td className="px-4 py-3 font-medium text-[#18181B]">{r.name}</td>
                  <td className="px-4 py-3 text-[#57534E]">{r.phone}</td>
                  <td className="px-4 py-3">₹{r.rent}</td>
                  <td className="px-4 py-3">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
