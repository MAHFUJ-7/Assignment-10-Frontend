import Link from "next/link";
import { ArrowLeft, BadgeCheck, HeartPulse, ShieldCheck, Users } from "lucide-react";
import BrandLogo from "@/components/ui/logo";

const HIGHLIGHTS = [
  {
    icon: Users,
    title: "A network that shows up",
    copy: "Donors, volunteers and hospitals coordinating across all 64 districts.",
  },
  {
    icon: ShieldCheck,
    title: "Your data stays yours",
    copy: "Only signed-in members can view request details and donor contact info.",
  },
  {
    icon: HeartPulse,
    title: "Small act, lasting impact",
    copy: "One donation can support up to three patients on the path to recovery.",
  },
];

export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#fbf6f0]">
      <div className="flex min-h-screen w-full flex-col px-5 py-6 sm:px-8 lg:w-[56%] lg:px-14">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-[#6d5a5c] transition hover:bg-white hover:text-wine"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
        </div>
        <main
          id="main-content"
          tabIndex={-1}
          className="flex flex-1 items-center justify-center py-10 outline-none"
        >
          <div className="w-full max-w-[30rem]">{children}</div>
        </main>
        <p className="text-center text-[0.7rem] text-muted-foreground lg:text-left">
          © {new Date().getFullYear()} Hemora · Every drop finds its way.
        </p>
      </div>

      <aside className="relative hidden w-[44%] overflow-hidden bg-[#3d0d16] p-10 text-[#fff7f1] lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-30" />
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-[#e45b4e]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 h-96 w-96 rounded-full bg-[#7d2334]/70 blur-3xl" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#ffd4cb]">
            <BadgeCheck className="h-3.5 w-3.5" />
            Blood donation network
          </span>
          <h2 className="mt-7 font-display text-4xl font-semibold leading-[1.08] tracking-[-0.02em] xl:text-5xl">
            Someone nearby is ready to help.
            <span className="block text-[#f08a7f]">Be part of that moment.</span>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#e5c9c2]">
            Hemora brings donors and recipients together with clarity, dignity, and a
            follow-through that saves lives.
          </p>
        </div>

        <div className="relative space-y-4">
          <svg
            viewBox="0 0 200 200"
            className="mb-8 h-28 w-28 animate-floaty"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M100 14c40 42 66 68 66 104a66 66 0 1 1-132 0c0-36 26-62 66-104Z"
              fill="#fff7f1"
              fillOpacity="0.96"
            />
            <path
              d="M66 124h24l10-22 16 42 10-20h18"
              stroke="#e45b4e"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {HIGHLIGHTS.map(({ icon: Icon, title, copy }) => (
            <div
              key={title}
              className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#ffd4cb]">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold">{title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#d9bfb9]">{copy}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="relative text-xs text-[#b99b96]">
          “The best way to find yourself is to lose yourself in the service of others.” —
          Mahatma Gandhi
        </p>
      </aside>
    </div>
  );
}
