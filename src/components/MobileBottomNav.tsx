"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/stays", label: "PGs" },
  { href: "/hotels", label: "Hotels" },
  { href: "/apartments", label: "Flats" },
  { href: "/login", label: "Sign In" },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#4D4948]/30 bg-[#634B37] text-[#D3CCC2] md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2.5">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[#A38F7D] text-[#4D4948]"
                  : "text-[#D3CCC2] hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
