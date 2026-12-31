import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  HandHeart,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Siren,
  UserPlus,
} from "lucide-react";
import FeaturedRequests from "@/components/public/FeaturedRequests";
import ContactSection from "@/components/public/ContactSection";
import Avatar from "@/components/ui/avatar";
import { DropMark } from "@/components/ui/logo";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const STEPS = [
  {
    icon: UserPlus,
    step: "01",
    title: "Join the network",
    copy: "Create a free donor profile with your blood group and district. It takes less than a minute — no fees, no paperwork.",
  },
  {
    icon: Siren,
    step: "02",
    title: "Find or post a request",
    copy: "Search verified donors near you, or post a request with hospital, date and time so the right people can respond fast.",
  },
  {
    icon: HandHeart,
    step: "03",
    title: "Donate and follow through",
    copy: "Donors pledge with one tap. Track the request from pending to in-progress to done, with volunteers coordinating every step.",
  },
];

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Role-based coordination",
    copy: "Admins verify accounts, volunteers manage requests, and donors respond — everyone sees exactly what they need.",
  },
  {
    icon: MapPin,
    title: "Hyper-local matching",
    copy: "Filter by blood group, district and upazila across all 64 districts so help arrives from as close to home as possible.",
  },
  {
    icon: BadgeCheck,
    title: "Transparent funding ledger",
    copy: "Every contribution is recorded publicly to back the network with donor kits, blood camps, and emergency transport.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-soft opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="pointer-events-none absolute -left-32 top-16 h-96 w-96 rounded-full bg-coral/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-[28rem] w-[28rem] rounded-full bg-wine/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:pb-28 lg:pt-20">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#efd8cf] bg-white/80 px-4 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-wine shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-coral" />
              Bangladesh&apos;s community blood network
            </span>

            <h1 className="mt-6 font-display text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl lg:text-[4.35rem]">
              Every drop{" "}
              <span className="relative inline-block text-wine">
                finds its way
                <svg
                  viewBox="0 0 320 18"
                  className="absolute -bottom-2 left-0 h-3 w-full text-coral"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 12C74 4 168 3 316 9"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-[#5d4b4d] sm:text-lg">
              Hemora connects patients, hospitals and verified blood donors across all 64
              districts of Bangladesh. Post a request, find a matching donor nearby, or join
              the network — so no one waits for the blood they need.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/register" className="btn btn-primary btn-lg">
                <HeartPulse className="h-5 w-5" />
                Join as a donor
              </Link>
              <Link href="/search" className="btn btn-outline btn-lg">
                <Search className="h-5 w-5" />
                Search Donors
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
              <div className="flex items-center">
                <div className="flex -space-x-2.5">
                  {["Nusrat Jahan", "Tanvir Hasan", "Farhan Kabir", "Mim Akter"].map((name) => (
                    <Avatar
                      key={name}
                      name={name}
                      className="h-10 w-10 border-2 border-[#fbf6f0] text-[0.68rem]"
                    />
                  ))}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-bold text-ink">Growing every day</p>
                  <p className="text-xs text-muted-foreground">
                    Donors, volunteers &amp; hospitals across Bangladesh
                  </p>
                </div>
              </div>

              <dl className="flex items-center gap-6 border-l border-[#eadcd2] pl-6">
                <div>
                  <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                    Districts
                  </dt>
                  <dd className="font-display text-2xl font-semibold text-wine">64</dd>
                </div>
                <div>
                  <dt className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                    Blood groups
                  </dt>
                  <dd className="font-display text-2xl font-semibold text-wine">8</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-[30rem] animate-rise [animation-delay:120ms]">
            <div className="relative aspect-[4/4.4] w-full">
              <div className="absolute inset-x-6 bottom-4 top-10 rounded-[2.6rem] bg-gradient-to-br from-[#7d2334] via-[#5a1421] to-[#3a0c15] shadow-[0_45px_90px_-40px_rgba(60,15,24,0.75)]" />
              <div className="absolute inset-x-6 bottom-4 top-10 overflow-hidden rounded-[2.6rem]">
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-coral/25 blur-2xl" />
                <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-[#e45b4e]/20 blur-2xl" />
                <svg
                  viewBox="0 0 200 260"
                  className="absolute bottom-6 left-1/2 h-[64%] -translate-x-1/2 opacity-95"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M100 14c40 52 72 88 72 132a72 72 0 1 1-144 0c0-44 32-80 72-132Z"
                    fill="url(#heroDrop)"
                  />
                  <path
                    d="M58 148h34l13-28 20 54 14-26h28"
                    stroke="#fff7f1"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.92"
                  />
                  <defs>
                    <linearGradient id="heroDrop" x1="40" y1="20" x2="170" y2="230" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#fff7f1" />
                      <stop offset="0.55" stopColor="#f6c8c1" />
                      <stop offset="1" stopColor="#e45b4e" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute bottom-7 left-1/2 h-6 w-40 -translate-x-1/2 rounded-[100%] bg-black/25 blur-md" />
              </div>

              <div className="absolute left-0 top-6 w-[15.5rem] rounded-2xl border border-white/60 bg-[#fffdfb]/95 p-4 shadow-[0_24px_50px_-24px_rgba(60,15,24,0.55)] backdrop-blur animate-floaty">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-coral">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-coral" />
                    Live request
                  </span>
                  <span className="rounded-full bg-gradient-to-br from-[#7d2334] to-[#4c111c] px-2.5 py-1 font-display text-xs font-bold text-white">
                    O−
                  </span>
                </div>
                <p className="mt-3 font-display text-lg font-semibold leading-tight text-ink">
                  For a cardiac surgery
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Dhaka Medical College Hospital
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#f1e6de] pt-3 text-[0.7rem]">
                  <span className="font-bold text-wine">Needed today, 4:30 PM</span>
                  <span className="rounded-full bg-teal-soft px-2 py-0.5 font-bold text-teal">
                    Pending
                  </span>
                </div>
              </div>

              <div className="absolute bottom-14 right-0 w-[13.5rem] rounded-2xl border border-white/60 bg-[#fffdfb]/95 p-4 shadow-[0_24px_50px_-24px_rgba(60,15,24,0.55)] backdrop-blur animate-floaty [animation-delay:1.4s]">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-teal-soft text-teal">
                    <BadgeCheck className="h-[1.125rem] w-[1.125rem]" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">Donor matched</p>
                    <p className="text-[0.68rem] text-muted-foreground">Saddam Hossain · 2.4 km</p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#f1e6de]">
                  <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-coral to-wine" />
                </div>
              </div>

              <div className="absolute right-6 top-0 inline-flex items-center gap-2 rounded-full border border-[#efd8cf] bg-white/95 px-3.5 py-2 text-xs font-bold text-wine shadow-lg">
                <CalendarCheck className="h-4 w-4 text-coral" />
                Live across 64 districts
              </div>
            </div>

            <div className="absolute -bottom-2 -left-2 hidden items-center gap-2 rounded-2xl border border-[#eadfd7] bg-white px-4 py-3 shadow-xl sm:flex">
              <DropMark className="h-9 w-9" />
              <div>
                <p className="text-xs font-bold text-ink">Every drop, a lifeline.</p>
                <p className="text-[0.68rem] text-muted-foreground">Verified donors · 64 districts</p>
              </div>
            </div>
          </div>
        </div>

        {/* Blood group ticker */}
        <div className="relative border-y border-[#eadfd7] bg-wine text-[#fff7f1]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-4 sm:px-6 lg:justify-between lg:px-8">
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-[#f4c8be]">
              Eight groups. One network.
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {BLOOD_GROUPS.map((group) => (
                <span
                  key={group}
                  className="inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 px-3 font-display text-sm font-semibold text-white"
                >
                  {group}
                </span>
              ))}
            </div>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ffd4cb] transition hover:text-white"
            >
              Add yours <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-coral" />
            How Hemora works
          </span>
          <h2 className="section-title mt-4 text-4xl sm:text-[2.75rem]">
            From request to recovery in three calm steps
          </h2>
          <p className="section-copy mt-4">
            We keep the process simple for donors and transparent for families, so nobody has to
            chase a miracle under pressure.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, step, title, copy }) => (
            <article
              key={step}
              className="group relative overflow-hidden rounded-[1.6rem] border border-[#eee0d6] bg-[#fffdfb] p-7 transition duration-300 hover:-translate-y-1 hover:border-coral/30 hover:shadow-[0_28px_55px_-34px_rgba(76,17,28,0.5)]"
            >
              <div className="flex items-start justify-between">
                <span className="inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-2xl bg-wine p-3.5 text-[#fff7f1] shadow-[0_14px_26px_-14px_rgba(76,17,28,0.9)]">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="font-display text-4xl font-semibold text-[#f0dfd4]">{step}</span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-semibold text-ink">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Featured requests */}
      <FeaturedRequests />

      {/* Why Hemora + funding */}
      <section className="relative overflow-hidden bg-[#f6ede5] py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
          <div>
            <span className="eyebrow">
              <ShieldCheck className="h-3.5 w-3.5" />
              Built for trust
            </span>
            <h2 className="section-title mt-4 text-4xl sm:text-[2.75rem]">
              A network that treats every drop with care
            </h2>
            <p className="section-copy mt-5 max-w-xl">
              Blood donation is an act of trust. Hemora is designed around verification,
              privacy and follow-through — so donors feel confident and families feel
              supported.
            </p>

            <div className="mt-8 space-y-5">
              {TRUST_POINTS.map(({ icon: Icon, title, copy }) => (
                <div key={title} className="flex gap-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-wine shadow-sm ring-1 ring-[#efe0d6]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-ink">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4c111c] via-[#6f1d2b] to-[#8a2d3a] p-8 text-[#fff7f1] shadow-[0_40px_80px_-40px_rgba(60,15,24,0.7)]">
              <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-coral/30 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#ffd4cb]">
                  <HandHeart className="h-3.5 w-3.5" />
                  Hemora Care Fund
                </span>
                <h3 className="mt-5 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  Fund the logistics that save lives.
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#e9cfc8]">
                  Blood is free — getting it to the right hospital at the right hour is not.
                  Your contribution covers donor kits, emergency transport and district blood
                  camps. Every taka is tracked on a public ledger inside the app.
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[#f3ded8]">
                  <li className="flex items-center gap-2.5">
                    <BadgeCheck className="h-4 w-4 text-[#ffb4a8]" /> Donor refreshment &amp; care
                    kits
                  </li>
                  <li className="flex items-center gap-2.5">
                    <BadgeCheck className="h-4 w-4 text-[#ffb4a8]" /> Emergency transport
                    support
                  </li>
                  <li className="flex items-center gap-2.5">
                    <BadgeCheck className="h-4 w-4 text-[#ffb4a8]" /> Free blood grouping camps
                    in districts
                  </li>
                </ul>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/funding" className="btn btn-coral">
                    Give Fund
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/donation-requests"
                    className="btn border border-white/25 bg-transparent text-[#fff7f1] hover:bg-white/10"
                  >
                    Respond to a request
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="card-surface p-5">
                <p className="font-display text-3xl font-semibold text-wine">3 steps</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Register → post or find a request → donate with follow-through.
                </p>
              </div>
              <div className="card-surface p-5">
                <p className="font-display text-3xl font-semibold text-wine">64 districts</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  One nationwide network built around local donors and hospitals.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactSection />
    </>
  );
}
