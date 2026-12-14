import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { GoogleOneTap } from "@/components/GoogleOneTap";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Roomsure — Trust-First Stay Booking",
  description: "Book verified PGs & Hostels with upfront rules, live-camera verification, and zero hidden charges.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${ibmPlexMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#EAEAE3] text-[#18181B] font-sans pb-14 md:pb-0">
        {children}
        <GoogleOneTap />
        <MobileBottomNav />
      </body>
    </html>
  );
}
