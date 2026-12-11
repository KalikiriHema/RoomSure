"use client";

import { signOut } from "next-auth/react";

interface LogoutButtonProps {
  className?: string;
}

export function LogoutButton({ className }: LogoutButtonProps) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className={
        className ??
        "cursor-pointer rounded-xl border border-[#D5D4CC] bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
      }
    >
      Log out
    </button>
  );
}
