import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import BrandLogo from "@/components/ui/logo";

const FOOTER_LINKS = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Open Requests", href: "/donation-requests" },
      { label: "Find Donors", href: "/search" },
      { label: "Funding", href: "/funding" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Join as a donor", href: "/register" },
      { label: "Dashboard", href: "/dashboard" },
      { label: "Profile", href: "/dashboard/profile" },
    ],
  },
];

const SOCIALS = [
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "X (Twitter)", href: "https://x.com", icon: FaXTwitter },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
];

export default function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-[#2f0b13] text-[#f6e9e2]">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#e45b4e]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-[#7d2334]/50 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr_0.75fr_1.1fr]">
          <div>
            <BrandLogo tone="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#d9bfb9]">
              Hemora is a community-powered blood donation network for Bangladesh. We connect
              donors, volunteers and recipients in minutes — so every drop finds its way to
              someone who needs it.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {SOCIALS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f6e9e2] transition hover:-translate-y-0.5 hover:border-coral/60 hover:bg-coral hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {FOOTER_LINKS.map((column) => (
            <div key={column.title}>
              <h3 className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-[#f08a7f]">
                {column.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-1.5 text-sm text-[#d9bfb9] transition hover:text-white"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-[#f08a7f]">
              Reach us
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-[#d9bfb9]">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <span>Level 4, House 27, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <a href="tel:+8801712345678" className="transition hover:text-white">
                  +880 1712-345678
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <a href="mailto:hello@hemora.org" className="transition hover:text-white">
                  hello@hemora.org
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                <span>Support desk: Sat–Thu, 9:00 AM – 9:00 PM</span>
              </li>
            </ul>
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs leading-relaxed text-[#e7cfc8]">
              <span className="font-bold text-white">Medical emergency?</span> Call{" "}
              <a href="tel:999" className="font-bold text-[#ffb4a8] underline">
                999
              </a>{" "}
              or the blood bank hotline{" "}
              <a href="tel:16263" className="font-bold text-[#ffb4a8] underline">
                16263
              </a>{" "}
              right away.
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-[#b99b96] md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Hemora. Every drop finds its way.</p>
          <p className="max-w-2xl md:text-right">
            Hemora shares general donation information only and is not a substitute for
            professional medical advice. Always follow your hospital or blood bank guidance.
          </p>
        </div>
      </div>
    </footer>
  );
}
