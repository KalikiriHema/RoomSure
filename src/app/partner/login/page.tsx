"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [propertyName, setPropertyName] = useState("");
  const [role, setRole] = useState<"OWNER" | "WARDEN">("OWNER");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === "signup") {
      const regRes = await fetch("/api/v1/partner/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, name, role, propertyName }),
      });

      if (!regRes.ok) {
        const data = await regRes.json().catch(() => ({}));
        setLoading(false);
        setError(data?.error?.message ?? "Could not register partner account.");
        return;
      }
    }

    const res = await signIn("credentials", {
      phone,
      password,
      name,
      role,
      mode: "signin",
      redirect: false,
    });

    // If DB was unreachable and local fallback needs signup mode
    if (res?.error && mode === "signup") {
      const fallbackRes = await signIn("credentials", {
        phone,
        password,
        name,
        role,
        mode: "signup",
        redirect: false,
      });
      setLoading(false);
      if (fallbackRes?.error) {
        setError("Partner account already exists. Please Sign In.");
        return;
      }
      const params = new URLSearchParams(window.location.search);
      router.push(params.get("callbackUrl") || "/dashboard");
      return;
    }

    setLoading(false);
    if (res?.error) {
      setError("Partner account not found. Please Register Your Property first.");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    router.push(params.get("callbackUrl") || "/dashboard");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#18181B] px-4 py-10 text-[#EAEAE3]">
      <div className="w-full max-w-md rounded-2xl border border-[#57534E]/40 bg-white p-7 text-[#18181B] shadow-xl">
        <Link href="/" className="text-xs font-semibold text-[#5E6B52] hover:underline">
          &larr; Back to Home
        </Link>

        <span className="mt-3 inline-block rounded-full bg-[#5E6B52]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5E6B52]">
          Roomsure Partner Portal
        </span>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[#18181B]">
          {mode === "signin" ? "Partner Sign In" : "Be a part of Roomsure"}
        </h1>
        <p className="mt-1 text-xs text-[#57534E]">
          {mode === "signin"
            ? "Access your Owner or Warden dashboard to manage beds, tenants, and rent."
            : "Register your property, verify with live camera, and receive guaranteed payouts."}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#DFDFD6] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mode === "signin" ? "bg-[#18181B] text-white" : "text-[#57534E] hover:text-[#18181B]"
            }`}
          >
            Partner Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mode === "signup" ? "bg-[#18181B] text-white" : "text-[#57534E] hover:text-[#18181B]"
            }`}
          >
            Register Property
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#18181B]">Your Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "OWNER" | "WARDEN")}
              className="mt-1 w-full rounded-xl border border-[#D5D4CC] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
            >
              <option value="OWNER">Property Owner</option>
              <option value="WARDEN">Building Warden</option>
            </select>
          </div>

          {mode === "signup" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder=""
                  className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
                />
              </div>

              {role === "OWNER" && (
                <div>
                  <label className="block text-xs font-semibold text-[#18181B]">
                    Property Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={propertyName}
                    onChange={(e) => setPropertyName(e.target.value)}
                    placeholder=""
                    className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#18181B]">Email</label>
            <input
              type="email"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder=""
              className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#18181B]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-[#18181B] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E6B52] disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign In to Dashboard"
                : "Register & Continue"}
          </button>
        </form>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            className="w-full cursor-pointer rounded-xl border border-[#D5D4CC] bg-white py-2.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#F5F5F0]"
          >
            Continue with Google
          </button>
        </div>

        <div className="mt-6 border-t border-[#EAEAE3] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
            Quick Demo Access
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => router.push("/dashboard?demo=1")}
              className="cursor-pointer rounded-xl bg-[#5E6B52] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#18181B]"
            >
              Demo Owner
            </button>
            <button
              type="button"
              onClick={() => router.push("/dashboard?demo=1&role=WARDEN")}
              className="cursor-pointer rounded-xl bg-[#DFDFD6] py-2 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#D5D4CC]"
            >
              Demo Warden
            </button>
            <button
              type="button"
              onClick={() => router.push("/admin?demo=1")}
              className="cursor-pointer rounded-xl bg-[#57534E] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#18181B]"
            >
              Demo Admin
            </button>
          </div>
        </div>

        <div className="mt-4 border-t border-[#EAEAE3] pt-4 text-center">
          <p className="text-xs text-[#57534E]">
            Looking for a PG or hostel?{" "}
            <Link href="/login" className="font-semibold text-[#5E6B52] hover:underline">
              Stay Seeker Sign In &rarr;
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
