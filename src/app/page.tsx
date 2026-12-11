import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { FaqSection } from "@/components/FaqSection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#EAEAE3] text-[#18181B] selection:bg-[#5E6B52]/15 selection:text-[#5E6B52]">
      <Navbar />

      {/* Editorial Hero */}
      <section className="mx-auto max-w-4xl px-6 pt-16 pb-20 text-center sm:pt-24 sm:pb-24">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D5D4CC] bg-white px-3.5 py-1.5 text-xs font-medium text-[#57534E] shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-[#B87A6A]" />
          Verified stays and transparent rent
        </div>

        <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.12] tracking-tight text-[#18181B] sm:text-5xl lg:text-[3.5rem]">
          See the real room.{" "}
          <span className="text-[#5E6B52] underline decoration-[#B87A6A]/60 decoration-3 underline-offset-8">
            Book the exact bed.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#57534E] sm:text-lg">
          Compare verified PGs, hostels, hotels, apartments, and homes with
          every cost and rule shown upfront: monthly rent, deposit,
          registration fee, lock-in, and notice period.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/stays"
            className="rounded-xl bg-[#5E6B52] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#4A5540] transition-all"
          >
            Explore PGs &amp; Hostels
          </Link>
          <Link
            href="/hotels"
            className="rounded-xl border border-[#D5D4CC] bg-white px-6 py-3.5 text-sm font-semibold text-[#18181B] shadow-2xs hover:border-[#5E6B52]/40 hover:bg-[#DFDFD6]/50 transition-all"
          >
            Explore Hotels
          </Link>
          <Link
            href="/apartments"
            className="rounded-xl border border-[#D5D4CC] bg-white px-6 py-3.5 text-sm font-semibold text-[#18181B] shadow-2xs hover:border-[#5E6B52]/40 hover:bg-[#DFDFD6]/50 transition-all"
          >
            Apartments &amp; Homes
          </Link>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 border-t border-[#D5D4CC] pt-6 text-xs font-medium text-[#57534E]">
          <span className="flex items-center gap-1.5">
            <span className="text-[#5E6B52]">✓</span> Live-Camera Verified
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-[#5E6B52]">✓</span> Exact Bed Selection
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-[#5E6B52]">✓</span> Upfront Rules &amp; Deposits
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-[#5E6B52]">✓</span> Payment-Verified Ratings
          </span>
        </div>
      </section>

      {/* How Roomsure Works */}
      <section id="how-it-works" className="border-y border-[#D5D4CC] bg-[#DFDFD6]/60 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B87A6A]">
              How it works
            </span>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
              Built to eliminate surprises before you move in.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[#D5D4CC] bg-white p-6">
              <div className="font-mono text-xs font-semibold text-[#5E6B52]">01 · LIVE PHOTOS</div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#18181B]">
                Captured in real time
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                Properties upload photos directly through the in-app camera with
                server timestamps, so listings always reflect current conditions.
              </p>
            </div>

            <div className="rounded-2xl border border-[#D5D4CC] bg-white p-6">
              <div className="font-mono text-xs font-semibold text-[#5E6B52]">02 · EXACT SELECTION</div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#18181B]">
                Choose your exact bed or room
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                View live availability by floor, room, and bed, along with every
                fee and house rule before you submit a request.
              </p>
            </div>

            <div className="rounded-2xl border border-[#D5D4CC] bg-white p-6">
              <div className="font-mono text-xs font-semibold text-[#5E6B52]">03 · FAST CONFIRMATION</div>
              <h3 className="mt-3 font-display text-xl font-semibold text-[#18181B]">
                24-hour approval and instant receipts
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                Owners and wardens respond within 24 hours. Once you move in,
                pay rent easily on your schedule and get instant digital
                receipts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About / Our Motto + Guests & Owners */}
      <section id="about" className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="mb-12 max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B87A6A]">
            About Roomsure
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
            Finding a stay should feel safe and simple.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#57534E]">
            New city. New chapter. Zero guesswork. We connect you with real
            rooms, honest rules, and a place that feels like home.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* For Guests & Residents */}
          <div className="rounded-2xl border border-[#D5D4CC] bg-white p-8">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B87A6A]">
              For Guests &amp; Residents
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#18181B]">
              Book with complete clarity
            </h3>
            <p className="mt-2 text-sm text-[#57534E]">
              Students, professionals, travelers, and families see every cost and
              house rule before paying.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#18181B]">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 text-[#5E6B52]">✓</span>
                <span>See real photos taken live on-site.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 text-[#5E6B52]">✓</span>
                <span>Know every cost and rule before you pay.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 text-[#5E6B52]">✓</span>
                <span>Read ratings from verified residents.</span>
              </li>
            </ul>
          </div>

          {/* For Property Owners & Building Wardens */}
          <div className="rounded-2xl border border-[#5E6B52]/20 bg-[#5E6B52] p-8 text-[#EAEAE3]">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#E7C2AE]">
              For Property Owners &amp; Building Wardens
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-white">
              Free mobile-first property dashboard
            </h3>
            <p className="mt-2 text-sm text-[#D8E2DC]">
              Replace paper registers and Excel. Manage multiple buildings,
              delegate to wardens, and automate monthly rent collection.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#EAEAE3]">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 text-[#E7C2AE]">✓</span>
                <span>Manage rooms and beds from your phone.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 text-[#E7C2AE]">✓</span>
                <span>Track rent and send receipts in one place.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 text-[#E7C2AE]">✓</span>
                <span>Assign wardens without sharing bank access.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <FaqSection />

      {/* Structured Professional Footer */}
      <footer className="border-t border-[#D5D4CC] bg-white pt-14 pb-10">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-1">
              <Link
                href="/"
                className="inline-flex cursor-pointer items-center overflow-hidden rounded-lg transition-opacity hover:opacity-85"
              >
                <img
                  src="/images/roomsure-logo.jpg"
                  alt="RoomSure"
                  className="h-14 w-auto scale-150 object-contain mix-blend-multiply"
                />
              </Link>
              <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
                Connecting guests and residents with verified stays—real photos,
                exact bed availability, and upfront terms.
              </p>
            </div>

            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#18181B]">
                Explore Stays
              </h4>
              <ul className="mt-4 space-y-2.5 text-xs font-medium text-[#57534E]">
                <li>
                  <Link href="/stays" className="hover:text-[#5E6B52] transition-colors">
                    PGs &amp; Hostels
                  </Link>
                </li>
                <li>
                  <Link href="/hotels" className="hover:text-[#5E6B52] transition-colors">
                    Hotels &amp; Short Stays
                  </Link>
                </li>
                <li>
                  <Link href="/apartments" className="hover:text-[#5E6B52] transition-colors">
                    Apartments &amp; Homes
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#18181B]">
                Platform
              </h4>
              <ul className="mt-4 space-y-2.5 text-xs font-medium text-[#57534E]">
                <li>
                  <a href="#how-it-works" className="hover:text-[#5E6B52] transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-[#5E6B52] transition-colors">
                    About Roomsure
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#5E6B52] transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#18181B]">
                Account
              </h4>
              <ul className="mt-4 space-y-2.5 text-xs font-medium text-[#57534E]">
                <li>
                  <Link href="/login" className="hover:text-[#5E6B52] transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-[#5E6B52] transition-colors">
                    Owner &amp; Warden Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#D5D4CC] pt-6 text-xs text-[#57534E] sm:flex-row sm:items-center">
            <p>© 2026 Roomsure. All rights reserved.</p>
            <p className="font-mono text-[11px]">Verified stays · Upfront rules</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
