import { DropMark } from "@/components/ui/logo";

export default function RootLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#fbf6f0] px-6 text-center"
    >
      <div className="relative">
        <span className="absolute inset-0 -m-3 animate-ping rounded-[1.4rem] bg-coral/20" />
        <DropMark className="relative h-14 w-14 animate-soft-pulse rounded-[1.2rem]" />
      </div>
      <div>
        <p className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
          Hemora
        </p>
        <p className="mt-1 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-coral">
          Every drop finds its way
        </p>
      </div>
      <span className="sr-only">Loading, please wait…</span>
    </div>
  );
}
