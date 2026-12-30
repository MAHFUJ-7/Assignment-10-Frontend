import Link from "next/link";
import { cn } from "@/lib/utils";

export function DropMark({ className = "h-9 w-9" }) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[0.9rem] bg-gradient-to-br from-[#7d2334] via-[#6f1d2b] to-[#42101a] shadow-[0_10px_24px_-12px_rgba(111,29,43,0.9)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="h-[78%] w-[78%]" fill="none">
        <path
          d="M20 4.5c5.6 7.4 10.2 12.7 10.2 19.1A10.2 10.2 0 0 1 20 33.8a10.2 10.2 0 0 1-10.2-10.2C9.8 17.2 14.4 11.9 20 4.5Z"
          fill="#fff7f1"
        />
        <path
          d="M11.7 22.4h4.6l2-4.3 3.1 8 2.1-3.7h4.8"
          stroke="#e45b4e"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function BrandLogo({
  href = "/",
  tone = "dark",
  compact = false,
  className,
}) {
  const isLight = tone === "light";
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 no-underline",
        className,
      )}
      aria-label="Hemora home"
    >
      <DropMark className={compact ? "h-8 w-8" : "h-10 w-10"} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.55rem] font-semibold tracking-[-0.03em] transition-colors",
            isLight ? "text-[#fff7f1]" : "text-ink",
            compact && "text-[1.3rem]",
          )}
        >
          Hemora
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 text-[0.58rem] font-bold uppercase tracking-[0.22em]",
              isLight ? "text-[#f4c8be]" : "text-coral",
            )}
          >
            Blood network
          </span>
        )}
      </span>
    </Link>
  );
}
