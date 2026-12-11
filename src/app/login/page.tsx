"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type AuthMode = "signin" | "signup" | "forgot" | "reset";

export default function SeekerLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    const res = await signIn("credentials", {
      username,
      email: mode === "signup" ? email : undefined,
      password,
      name,
      role: "SEEKER",
      mode,
      redirect: false,
    });

    setLoading(false);
    if (res?.error) {
      setError(
        mode === "signin"
          ? "Invalid username/email or password."
          : "Account already exists with this username or email."
      );
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const callbackUrl = params.get("callbackUrl") || "/stays";
    router.push(callbackUrl);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    const res = await fetch("/api/v1/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data?.error?.message ?? "Failed to request password reset.");
      return;
    }

    if (data?.data?.devResetToken) {
      setResetToken(data.data.devResetToken);
    }
    setInfo(data?.data?.message ?? "Reset token generated. Enter your new password below.");
    setMode("reset");
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    const res = await fetch("/api/v1/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: resetToken, newPassword }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data?.error?.message ?? "Invalid or expired reset token.");
      return;
    }

    setInfo("Password reset successful. Please sign in with your new password.");
    setPassword("");
    setNewPassword("");
    setResetToken("");
    setMode("signin");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#EAEAE3] px-4 py-10 text-[#18181B]">
      <div className="w-full max-w-md rounded-2xl border border-[#D5D4CC] bg-white p-7 shadow-lg shadow-[#18181B]/5">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs font-semibold text-[#5E6B52] hover:underline">
            &larr; Back to Home
          </Link>
          <span className="rounded-full bg-[#5E6B52]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5E6B52]">
            Roomsure Stay Seeker
          </span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-semibold text-[#18181B]">
          {mode === "signin" && "Welcome back, Stay Seeker"}
          {mode === "signup" && "Find your next verified stay"}
          {mode === "forgot" && "Forgot your password?"}
          {mode === "reset" && "Reset your password"}
        </h1>
        <p className="mt-1 text-xs text-[#57534E]">
          {mode === "signin" && "Sign in with your username or email to manage your stays."}
          {mode === "signup" && "Create your Stay Seeker account to book PGs, hostels, and homes."}
          {mode === "forgot" && "Enter your registered email to receive a password reset token."}
          {mode === "reset" && "Enter your reset token and choose a new password."}
        </p>

        {(mode === "signin" || mode === "signup") && (
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#DFDFD6] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
                setInfo(null);
              }}
              className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                mode === "signin" ? "bg-[#5E6B52] text-white" : "text-[#57534E] hover:text-[#18181B]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
                setInfo(null);
              }}
              className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                mode === "signup" ? "bg-[#5E6B52] text-white" : "text-[#57534E] hover:text-[#18181B]"
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {info && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            {info}
          </div>
        )}

        {(mode === "signin" || mode === "signup") && (
          <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3.5">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder=""
                  className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#18181B]">
                {mode === "signin" ? "Username or Email" : "Username"}
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder=""
                className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
              />
            </div>

            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-[#18181B]">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder=""
                  className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[#18181B]">Password</label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setError(null);
                      setInfo(null);
                    }}
                    className="cursor-pointer text-xs font-medium text-[#5E6B52] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=""
                className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-[#5E6B52] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A5540] disabled:opacity-60"
            >
              {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Seeker Account"}
            </button>
          </form>
        )}

        {mode === "forgot" && (
          <form onSubmit={handleForgotSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder=""
                className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-[#5E6B52] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A5540] disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Reset Token"}
            </button>
            <button
              type="button"
              onClick={() => setMode("signin")}
              className="w-full cursor-pointer text-xs font-medium text-[#57534E] hover:underline"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {mode === "reset" && (
          <form onSubmit={handleResetSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">Reset Token</label>
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder=""
                className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B]">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder=""
                className="mt-1 w-full rounded-xl border border-[#D5D4CC] px-3.5 py-2.5 text-sm outline-none focus:border-[#5E6B52]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-[#5E6B52] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A5540] disabled:opacity-60"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
            <button
              type="button"
              onClick={() => setMode("signin")}
              className="w-full cursor-pointer text-xs font-medium text-[#57534E] hover:underline"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {(mode === "signin" || mode === "signup") && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/stays" })}
              className="w-full cursor-pointer rounded-xl border border-[#D5D4CC] bg-white py-2.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#F5F5F0]"
            >
              Continue with Google
            </button>
          </div>
        )}

        <div className="mt-6 border-t border-[#EAEAE3] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E]">
            Quick Demo Access
          </p>
          <button
            type="button"
            onClick={() => router.push("/stays?demo=1")}
            className="mt-2 w-full cursor-pointer rounded-xl bg-[#18181B] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5E6B52]"
          >
            Demo Stay Seeker
          </button>
        </div>

        <div className="mt-4 border-t border-[#EAEAE3] pt-4 text-center">
          <p className="text-xs text-[#57534E]">
            Own or manage a PG, hostel, or apartment?{" "}
            <Link href="/partner/login" className="font-semibold text-[#5E6B52] hover:underline">
              Partner with Roomsure &rarr;
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
