import Link from "next/link";
import { ArrowLeft, ArrowRight, ClipboardList, HeartHandshake, Search } from "lucide-react";
import BrandLogo, { DropMark } from "@/components/ui/logo";

export const metadata = {
  title: "Page Not Found",
};

const QUICK_LINKS = [
  {
    href: "/donation-requests",
    icon: ClipboardList,
    label: "Open requests",
    hint: "See who needs blood nearby right now.",
  },
  {
    href: "/search",
    icon: Search,
    label: "Find donors",
    hint: "Search by blood group, district and upazila.",
  },
  {
    href: "/funding",
    icon: HeartHandshake,
    label: "Care Fund",
    hint: "Support donor kits, transport and camps.",
  },
];

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#fbf6f0]">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" />
      <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-coral/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-wine/10 blur-3xl" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <BrandLogo />
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d5a5c] transition hover:text-wine">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back home
        </Link>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 pb-16 pt-6 text-center outline-none sm:px-6 lg:px-8"
      >
        <div className="relative">
          <p className="select-none font-display text-[7rem] font-semibold leading-none tracking-[-0.06em] text-wine/10 sm:text-[11rem]">
            404
          </p>
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <DropMark className="h-20 w-20 rotate-[-6deg] rounded-[1.6rem] shadow-[0_24px_44px_-20px_rgba(60,15,24,0.75)]" />
          </span>
        </div>

        <span className="eyebrow mt-6">
          <span className="h-1.5 w-1.5 rounded-full bg-coral" />
          Page not found
        </span>
        <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl">
          This page has already found its way elsewhere.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          The link may be broken, the request may have been removed, or the address might have a
          small typo. Let&apos;s get you back to something useful — someone nearby might be waiting
          for your blood type.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link href="/" className="btn btn-primary">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <Link href="/donation-requests" className="btn btn-outline">
            Browse open requests
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid w-full max-w-3xl gap-3.5 sm:grid-cols-3">
          {QUICK_LINKS.map(({ href, icon: Icon, label, hint }) => (
            <Link
              key={href}
              href={href}
              className="group rounded-2xl border border-[#f0e4dc] bg-white/80 p-4 text-left backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-coral/40 hover:bg-white"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-wine text-[#fff7f1]">
                <Icon className="h-[1.125rem] w-[1.125rem]" />
              </span>
              <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-ink">
                {label}
                <ArrowRight className="h-3.5 w-3.5 text-coral opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{hint}</p>
            </Link>
          ))}
        </div>
      </main>

      <footer className="relative border-t border-[#eadfd7]/70 py-5 text-center text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[#9b8a8c]">
        Hemora — Every drop finds its way
      </footer>
    </div>
  );
}
