"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, TriangleAlert } from "lucide-react";
import BrandLogo from "@/components/ui/logo";

export default function AppError({ error, reset }) {
  useEffect(() => {
    console.error("Hemora route error:", error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#fbf6f0]">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" />
      <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-coral/15 blur-3xl" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <BrandLogo />
        <span className="rounded-full bg-amber-50 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-amber-800 ring-1 ring-amber-200">
          Recoverable error
        </span>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 pb-16 text-center outline-none sm:px-6"
      >
        <div className="card-surface w-full p-7 sm:p-10">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <TriangleAlert className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold tracking-[-0.02em] text-ink sm:text-4xl">
            A small hiccup — nothing we can&apos;t recover from.
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
            Something interrupted this page while it was loading. Your account and data are safe.
            Try again, and if it keeps happening, head back home and re-open the page from there.
          </p>

          {error?.digest && (
            <p className="mx-auto mt-4 w-fit rounded-full bg-[#f6ede6] px-3 py-1 font-mono text-[0.68rem] text-[#7a686a]">
              Ref: {error.digest}
            </p>
          )}

          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={() => reset()} className="btn btn-primary">
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
            <Link href="/" className="btn btn-outline">
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
          </div>

          <p className="mt-7 border-t border-[#f0e4dc] pt-5 text-xs leading-relaxed text-muted-foreground">
            If you were in the middle of a donation request, a payment, or an emergency need, you
            can also{" "}
            <Link href="/donation-requests" className="font-semibold text-wine underline-offset-2 hover:underline">
              browse open requests
            </Link>{" "}
            or{" "}
            <Link href="/funding" className="font-semibold text-wine underline-offset-2 hover:underline">
              visit the Care Fund
            </Link>
            .
          </p>
        </div>
      </main>

      <footer className="relative border-t border-[#eadfd7]/70 py-5 text-center text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[#9b8a8c]">
        Hemora — Every drop finds its way
      </footer>
    </div>
  );
}
