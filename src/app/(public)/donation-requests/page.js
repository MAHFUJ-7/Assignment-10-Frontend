import Link from "next/link";
import { HeartHandshake, ShieldCheck, Timer } from "lucide-react";
import PublicRequestsClient from "@/components/public/PublicRequestsClient";

export const metadata = {
  title: "Open Donation Requests",
  description:
    "Browse pending blood donation requests across Bangladesh. Sign in to view full details and pledge a donation.",
};

const NOTES = [
  {
    icon: Timer,
    title: "Live & current",
    copy: "Only pending requests appear here — the moment a donor pledges, they leave this list.",
  },
  {
    icon: ShieldCheck,
    title: "Details stay private",
    copy: "Hospital address, contact info and the full story are visible only to signed-in members.",
  },
  {
    icon: HeartHandshake,
    title: "One tap to help",
    copy: "Open a request, check the date and hospital, then press Donate Now. The requester is notified.",
  },
];

export default function DonationRequestsPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[#eadfd7]/70 bg-[#f5ece4]">
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" />
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-coral/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              Open requests
            </span>
            <h1 className="section-title mt-4 text-4xl sm:text-5xl lg:text-[3.4rem]">
              Someone nearby is waiting for your blood type.
            </h1>
            <p className="section-copy mt-5 max-w-2xl text-base">
              These are verified, pending requests from hospitals and families across Bangladesh.
              Find a patient who matches your blood group, sign in, and pledge to donate — or{" "}
              <Link href="/register" className="link-underline">
                create your own request
              </Link>{" "}
              if you need help.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {NOTES.map(({ icon: Icon, title, copy }) => (
              <div
                key={title}
                className="flex gap-3.5 rounded-2xl border border-white/70 bg-white/70 p-4 backdrop-blur-sm"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-wine text-[#fff7f1]">
                  <Icon className="h-[1.125rem] w-[1.125rem]" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <PublicRequestsClient />
      </section>
    </>
  );
}
