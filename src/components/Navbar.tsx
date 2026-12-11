import Link from "next/link";
import { LogoutButton } from "@/components/LogoutButton";

export type UserRole = "SEEKER" | "OWNER" | "WARDEN" | "ADMIN" | null;

interface NavItem {
  label: string;
  href: string;
}

const NAV_BY_ROLE: Record<Exclude<UserRole, null>, NavItem[]> = {
  SEEKER: [
    { label: "PGs & Hostels", href: "/stays" },
    { label: "Hotels", href: "/hotels" },
    { label: "Apartments & Homes", href: "/apartments" },
    { label: "Dashboard", href: "/dashboard" },
  ],
  OWNER: [
    { label: "Overview", href: "/dashboard" },
    { label: "Register Property", href: "/dashboard/register" },
    { label: "Import", href: "/dashboard/import" },
    { label: "Promote", href: "/dashboard/promote" },
  ],
  WARDEN: [
    { label: "My Building", href: "/dashboard" },
    { label: "Stays", href: "/stays" },
  ],
  ADMIN: [
    { label: "Admin Console", href: "/admin" },
    { label: "Stays", href: "/stays" },
    { label: "Dashboard", href: "/dashboard" },
  ],
};

const PUBLIC_NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Stays", href: "/stays" },
  { label: "About", href: "/#about" },
];

export function Navbar({ role = null }: { role?: UserRole }) {
  const navItems = role ? NAV_BY_ROLE[role] : PUBLIC_NAV;

  return (
    <header className="sticky top-0 z-50 border-b border-[#D5D4CC] bg-[#EAEAE3]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="flex cursor-pointer items-center overflow-hidden rounded-lg transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E6B52]"
        >
          <img
            src="/images/roomsure-logo.jpg"
            alt="RoomSure"
            className="h-14 w-auto scale-150 object-contain mix-blend-multiply"
          />
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-[#57534E] md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative py-1 hover:text-[#5E6B52] transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#5E6B52] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E6B52] rounded-xs"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {role ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-xl border border-[#D5D4CC] bg-white px-4 py-2 text-sm font-medium text-[#18181B] hover:border-[#5E6B52]/40 transition-colors"
              >
                Dashboard
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/partner/login"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-[#5E6B52] hover:text-[#18181B] transition-colors lg:inline-block"
              >
                Register Your Property
              </Link>
              <Link
                href="/login?callbackUrl=/stays"
                className="rounded-xl bg-[#5E6B52] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#4A5540] transition-all"
              >
                Find Your Stay
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
