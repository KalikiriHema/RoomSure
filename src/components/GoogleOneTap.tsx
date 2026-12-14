"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
          }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export function GoogleOneTap() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("roomsure_auth_prompt_dismissed");
    if (!dismissed) {
      setVisible(true);
    }

    if (!clientId) return;

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      window.google?.accounts?.id?.initialize({
        client_id: clientId,
        auto_select: false,
        callback: () => {
          signIn("google", { callbackUrl: "/stays" });
        },
      });
      window.google?.accounts?.id?.prompt();
    };
    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, [clientId]);

  if (!visible) return null;

  const handleDismiss = () => {
    sessionStorage.setItem("roomsure_auth_prompt_dismissed", "1");
    setVisible(false);
  };

  return (
    <div className="fixed right-4 top-20 z-40 w-72 rounded-2xl border border-[#D5D4CC] bg-white p-4 shadow-xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#18181B]">Sign in to Roomsure</p>
          <p className="mt-0.5 text-[11px] text-[#57534E]">
            Save PGs and book instantly with your email.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss sign in prompt"
          className="cursor-pointer rounded-md px-1.5 py-0.5 text-xs text-[#57534E] hover:bg-[#EAEAE3]"
        >
          &times;
        </button>
      </div>
      <div className="mt-3">
        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl: "/stays" })}
          className="w-full cursor-pointer rounded-xl border border-[#D5D4CC] bg-white py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F5F5F0]"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}
