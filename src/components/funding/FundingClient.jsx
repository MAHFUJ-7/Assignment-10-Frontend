"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  HeartHandshake,
  Info,
  Landmark,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import Avatar from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/client-api";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export const CARE_FUND_GOAL = 100000;
const AMOUNT_CHIPS = [200, 500, 1000, 2500, 5000];
const MIN_AMOUNT = 10;
const MAX_AMOUNT = 100000;
const PAGE_SIZE = 8;

const IMPACT = [
  {
    icon: HeartHandshake,
    title: "Donor care kits",
    copy: "Refreshments, iron supplements and small thank-you kits for donors who show up at short notice.",
  },
  {
    icon: Landmark,
    title: "Emergency transport",
    copy: "Helps cover rickshaw, CNG and ambulance fares so a donor is never stopped by the cost of getting to hospital.",
  },
  {
    icon: Users,
    title: "District blood camps",
    copy: "Funds free grouping camps and awareness drives that keep a steady pool of verified donors ready in every district.",
  },
];

function providerLabel(provider) {
  if (provider === "stripe") return "Card · Stripe";
  return "Sandbox demo";
}

function FundBanner({ banner, onClose }) {
  if (!banner) return null;
  const tone =
    banner.type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : banner.type === "error"
        ? "border-rose-200 bg-rose-50 text-rose-800"
        : "border-amber-200 bg-amber-50 text-amber-800";
  const Icon =
    banner.type === "success" ? CheckCircle2 : banner.type === "error" ? XCircle : Info;

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm leading-relaxed",
        tone,
      )}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-bold">{banner.title}</p>
        {banner.message && <p className="mt-0.5 text-xs leading-relaxed opacity-90">{banner.message}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-2 py-0.5 text-xs font-bold opacity-70 transition hover:opacity-100"
          aria-label="Dismiss message"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

function LedgerSkeleton() {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-5 w-20" />
          <Skeleton className="hidden h-5 w-24 sm:block" />
        </div>
      ))}
    </div>
  );
}

export default function FundingClient({ user }) {
  const router = useRouter();
  const [ledger, setLedger] = useState({ items: [], totalAmount: 0, total: 0, page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [amount, setAmount] = useState("1000");
  const [amountError, setAmountError] = useState("");
  const [starting, setStarting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [banner, setBanner] = useState(null);

  const numericAmount = useMemo(() => {
    const value = Number(amount);
    return Number.isFinite(value) ? value : NaN;
  }, [amount]);

  /* ------------------------- Stripe return handling ------------------------ */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const sessionId = params.get("session_id");

    if (status === "cancelled") {
      setBanner({
        type: "info",
        title: "Checkout cancelled",
        message: "No payment was taken. Whenever you're ready, you can try again below.",
      });
      window.history.replaceState({}, "", "/funding");
      return;
    }

    if (status === "success" && sessionId) {
      let cancelled = false;
      setVerifying(true);
      setBanner({
        type: "info",
        title: "Confirming your payment…",
        message: "We're verifying the payment with Stripe. This only takes a moment.",
      });
      authedFetch("/api/funds/confirm", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      })
        .then((data) => {
          if (cancelled) return;
          setBanner({
            type: "success",
            title: "Thank you for supporting the Care Fund!",
            message:
              data.message ||
              `Your contribution of ${formatCurrency(data.fund?.amount)} is confirmed and now appears in the ledger.`,
          });
          setRefreshKey((value) => value + 1);
        })
        .catch((err) => {
          if (cancelled) return;
          setBanner({
            type: "error",
            title: "We couldn't confirm that payment",
            message:
              err.message ||
              "If money left your account, it will be reconciled automatically. Please contact support if it doesn't appear shortly.",
          });
          setRefreshKey((value) => value + 1);
        })
        .finally(() => {
          if (!cancelled) {
            setVerifying(false);
            window.history.replaceState({}, "", "/funding");
          }
        });
      return () => {
        cancelled = true;
      };
    }
  }, []);

  /* ------------------------------ Load ledger ------------------------------ */
  const loadLedger = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await authedFetch(`/api/funds?page=${page}&limit=${PAGE_SIZE}`);
      setLedger({
        items: data.items || [],
        totalAmount: data.totalAmount || 0,
        total: data.total || 0,
        page: data.page || 1,
        totalPages: data.totalPages || 1,
      });
    } catch (err) {
      setError(err.message || "Could not load the funding ledger.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadLedger();
  }, [loadLedger, refreshKey]);

  /* ------------------------------ Give fund -------------------------------- */
  const handleGive = async (event) => {
    event.preventDefault();
    if (!Number.isFinite(numericAmount) || numericAmount < MIN_AMOUNT || numericAmount > MAX_AMOUNT) {
      setAmountError(
        `Enter an amount between ${formatCurrency(MIN_AMOUNT)} and ${formatCurrency(MAX_AMOUNT)}.`,
      );
      return;
    }
    setAmountError("");
    setStarting(true);
    try {
      const data = await authedFetch("/api/funds/checkout", {
        method: "POST",
        body: JSON.stringify({ amount: numericAmount }),
      });

      if (data.provider === "stripe" && /^https?:\/\//i.test(data.url || "")) {
        toast.success("Redirecting you to Stripe's secure checkout…");
        window.location.assign(data.url);
        return;
      }

      if (data.url) {
        toast.info("Taking you to the sandbox checkout to finish your contribution.");
        router.push(data.url);
        return;
      }

      throw new Error("The payment provider did not return a checkout link. Please try again.");
    } catch (err) {
      toast.error(err.message || "Could not start the checkout. Please try again.");
      setStarting(false);
    }
  };

  const progress = Math.min(100, CARE_FUND_GOAL > 0 ? (ledger.totalAmount / CARE_FUND_GOAL) * 100 : 0);
  const firstName = String(user?.name || "friend").split(" ")[0];

  return (
    <div className="relative">
      {/* Hero band */}
      <section className="relative overflow-hidden border-b border-[#eadfd7]/70 bg-[#f5ece4]">
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" />
        <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-coral/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-coral" />
              Hemora Care Fund
            </span>
            <h1 className="section-title mt-4 text-4xl sm:text-5xl">
              Fuel the logistics that turn goodwill into transfusions.
            </h1>
            <p className="section-copy mt-5 max-w-2xl text-base">
              Blood itself is free — but donor kits, transport and district camps are not. Give
              what you can, {firstName}. Every contribution is recorded in the ledger below, visible
              to every signed-in member of Hemora.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            <div className="card-surface flex items-center gap-4 p-5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-wine text-[#fff7f1]">
                <CircleDollarSign className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Total raised
                </p>
                <p className="mt-0.5 truncate font-display text-2xl font-semibold text-ink">
                  {loading && ledger.totalAmount === 0 ? "…" : formatCurrency(ledger.totalAmount)}
                </p>
              </div>
            </div>
            <div className="card-surface flex items-center gap-4 p-5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                <Users className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Contributions
                </p>
                <p className="mt-0.5 font-display text-2xl font-semibold text-ink">
                  {loading && ledger.total === 0 ? "…" : ledger.total}
                </p>
              </div>
            </div>
            <div className="card-surface flex items-center gap-4 p-5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-soft text-teal">
                <Target className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Season goal
                </p>
                <p className="mt-0.5 font-display text-2xl font-semibold text-ink">
                  {formatCurrency(CARE_FUND_GOAL)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <FundBanner banner={banner} onClose={() => setBanner(null)} />
        </div>

        <div className="mt-2 grid items-start gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          {/* Give Fund card */}
          <section className="relative overflow-hidden rounded-[1.9rem] bg-gradient-to-br from-[#3a0d16] via-[#5a1623] to-[#7a2434] p-6 text-[#fff7f1] shadow-[0_36px_70px_-38px_rgba(60,15,24,0.75)] sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-coral/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-14 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#ffd4cb]">
                <Sparkles className="h-3.5 w-3.5" />
                Give Fund
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-[2.15rem]">
                Make a contribution in under a minute.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#e9cfc8]">
                Choose an amount or enter your own. You&apos;ll be taken to a secure checkout to
                complete the payment, then returned here with a receipt.
              </p>

              <form onSubmit={handleGive} className="mt-7 space-y-5" noValidate>
                <div>
                  <span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[#e6c3bb]">
                    Choose an amount (BDT)
                  </span>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {AMOUNT_CHIPS.map((value) => {
                      const active = amount === String(value);
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            setAmount(String(value));
                            setAmountError("");
                          }}
                          disabled={starting}
                          className={cn(
                            "rounded-xl border px-2 py-2.5 font-display text-base font-bold transition",
                            active
                              ? "border-[#ffd4cb] bg-[#fff7f1] text-wine shadow-[0_12px_24px_-14px_rgba(0,0,0,0.8)]"
                              : "border-white/20 bg-white/[0.07] text-[#f6e4de] hover:border-white/45 hover:bg-white/15",
                          )}
                        >
                          ৳{value.toLocaleString("en-US")}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="fund-amount"
                    className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[#e6c3bb]"
                  >
                    Or enter a custom amount
                  </label>
                  <div className="relative mt-2.5">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display text-xl font-bold text-[#ffd4cb]">
                      ৳
                    </span>
                    <input
                      id="fund-amount"
                      type="number"
                      inputMode="decimal"
                      min={MIN_AMOUNT}
                      max={MAX_AMOUNT}
                      step="1"
                      value={amount}
                      onChange={(event) => {
                        setAmount(event.target.value);
                        if (amountError) setAmountError("");
                      }}
                      disabled={starting}
                      className="h-[52px] w-full rounded-xl border border-white/25 bg-[#2a0810]/55 pl-10 pr-4 font-display text-2xl font-bold text-white outline-none transition placeholder:text-white/30 focus:border-[#ffd4cb] focus:bg-[#2a0810]/75"
                      aria-label="Contribution amount in BDT"
                      aria-invalid={Boolean(amountError)}
                    />
                  </div>
                  {amountError ? (
                    <p className="mt-1.5 text-xs font-semibold text-[#ffb4a8]">{amountError}</p>
                  ) : (
                    <p className="mt-1.5 text-[0.72rem] text-[#d9bcb5]">
                      Between ৳{MIN_AMOUNT} and ৳{MAX_AMOUNT.toLocaleString("en-US")}. One-time
                      contribution, no subscription.
                    </p>
                  )}
                </div>

                <div className="grid gap-3 rounded-2xl border border-white/12 bg-white/[0.06] p-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#d9bcb5]">
                      Contributing as
                    </p>
                    <p className="mt-1 truncate font-bold text-white">{user?.name}</p>
                    <p className="truncate text-[#e6cbc4]">{user?.email}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#d9bcb5]">
                      Your total
                    </p>
                    <p className="mt-0.5 font-display text-2xl font-bold text-[#fff7f1]">
                      {Number.isFinite(numericAmount) && numericAmount > 0
                        ? formatCurrency(numericAmount)
                        : "—"}
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="coral"
                  size="lg"
                  className="w-full"
                  disabled={starting || verifying}
                >
                  {starting ? (
                    <>
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      Preparing secure checkout…
                    </>
                  ) : (
                    <>
                      <HeartHandshake className="h-5 w-5" />
                      Give Fund
                      {Number.isFinite(numericAmount) && numericAmount >= MIN_AMOUNT && (
                        <span className="opacity-90">· {formatCurrency(numericAmount)}</span>
                      )}
                    </>
                  )}
                </Button>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.7rem] text-[#d9bcb5]">
                  <span className="inline-flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-[#ffb4a8]" />
                    Stripe-powered card checkout
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#ffb4a8]" />
                    Sandbox fallback when Stripe keys are absent
                  </span>
                </div>
                <p className="text-[0.7rem] leading-relaxed text-[#c9a8a1]">
                  Hemora never stores card details. In demo environments where Stripe keys are not
                  configured, checkout opens a clearly-labelled sandbox screen that moves no real
                  money.
                </p>
              </form>
            </div>
          </section>

          {/* Right column: progress + impact */}
          <div className="space-y-5">
            <section className="card-surface p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink">
                    This season&apos;s progress
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Towards {formatCurrency(CARE_FUND_GOAL)} for donor kits, transport and camps.
                  </p>
                </div>
                <span className="rounded-full bg-coral-soft px-3 py-1 font-display text-sm font-bold text-wine">
                  {Math.round(progress)}%
                </span>
              </div>

              <div className="mt-5 h-3.5 w-full overflow-hidden rounded-full bg-[#f1e5dc]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6f1d2b] via-[#c9483d] to-[#e45b4a] transition-[width] duration-700"
                  style={{ width: `${Math.max(progress, ledger.totalAmount > 0 ? 3 : 0)}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-wine">
                  {formatCurrency(ledger.totalAmount)} raised
                </span>
                <span className="text-muted-foreground">
                  {ledger.totalAmount >= CARE_FUND_GOAL
                    ? "Goal reached — thank you!"
                    : `${formatCurrency(Math.max(0, CARE_FUND_GOAL - ledger.totalAmount))} to go`}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#f0e4dc] pt-4 text-xs">
                <div className="rounded-2xl bg-[#fbf4ee] p-3.5">
                  <p className="flex items-center gap-1.5 font-bold text-ink">
                    <BadgeCheck className="h-4 w-4 text-teal" />
                    Public ledger
                  </p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">
                    Every paid contribution is listed below for signed-in members.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#fbf4ee] p-3.5">
                  <p className="flex items-center gap-1.5 font-bold text-ink">
                    <Banknote className="h-4 w-4 text-coral" />
                    No hidden fees
                  </p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">
                    100% of contributions go to Care Fund activities.
                  </p>
                </div>
              </div>
            </section>

            <section className="card-surface p-5 sm:p-6">
              <h2 className="font-display text-2xl font-semibold text-ink">How funds are used</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Three practical places where your contribution goes to work.
              </p>
              <div className="mt-4 space-y-3">
                {IMPACT.map(({ icon: Icon, title, copy }) => (
                  <div
                    key={title}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#f1e6de] bg-[#fffdfb] p-4"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-wine text-[#fff7f1]">
                      <Icon className="h-[1.125rem] w-[1.125rem]" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{copy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Ledger */}
        <section className="mt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" />
                Transparency ledger
              </span>
              <h2 className="section-title mt-3 text-3xl sm:text-4xl">Contributions ledger</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Every confirmed contribution, newest first. Only paid records appear here.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRefreshKey((value) => value + 1)}
              disabled={loading}
              className="w-fit"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              Refresh ledger
            </Button>
          </div>

          <div className="card-surface mt-6 overflow-hidden">
            {error ? (
              <div className="flex flex-col items-center px-6 py-12 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                  <RefreshCw className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                  We couldn&apos;t load the ledger
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{error}</p>
                <button
                  type="button"
                  onClick={() => setRefreshKey((value) => value + 1)}
                  className="btn btn-outline btn-sm mt-5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Try again
                </button>
              </div>
            ) : loading ? (
              <LedgerSkeleton />
            ) : ledger.items.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                  <HeartHandshake className="h-7 w-7" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
                  No contributions yet
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Be the first to support the Hemora Care Fund. Your name will be the first entry
                  in this ledger.
                </p>
                <a href="#fund-amount" className="btn btn-primary btn-sm mt-5">
                  Give Fund
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="pretty-scroll hidden overflow-x-auto md:block">
                  <table className="data-table min-w-[780px]">
                    <thead>
                      <tr>
                        <th>Supporter</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Status</th>
                        <th>Paid on</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ledger.items.map((fund) => (
                        <tr key={fund.id}>
                          <td>
                            <div className="flex items-center gap-3">
                              <Avatar name={fund.userName} className="h-9 w-9 text-xs" />
                              <div className="min-w-0">
                                <p className="truncate font-bold text-ink">{fund.userName}</p>
                                <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
                                  Ref #{fund.id.slice(-6).toUpperCase()}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="font-display text-base font-bold text-wine">
                              {formatCurrency(fund.amount)}
                            </span>
                          </td>
                          <td>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-bold",
                                fund.provider === "stripe"
                                  ? "bg-sky-50 text-sky-700"
                                  : "bg-[#f5ebe3] text-[#6b585a]",
                              )}
                            >
                              {fund.provider === "stripe" ? (
                                <CreditCard className="h-3 w-3" />
                              ) : (
                                <Sparkles className="h-3 w-3" />
                              )}
                              {providerLabel(fund.provider)}
                            </span>
                          </td>
                          <td>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.68rem] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Paid
                            </span>
                          </td>
                          <td className="text-xs text-muted-foreground">
                            {formatDate(fund.paidAt || fund.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="divide-y divide-[#f2e8e0] md:hidden">
                  {ledger.items.map((fund) => (
                    <div key={fund.id} className="flex items-start gap-3 p-4">
                      <Avatar name={fund.userName} className="h-10 w-10 text-xs" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="truncate text-sm font-bold text-ink">{fund.userName}</p>
                          <p className="shrink-0 font-display text-base font-bold text-wine">
                            {formatCurrency(fund.amount)}
                          </p>
                        </div>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.7rem] text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3 w-3 text-coral" />
                            {formatDate(fund.paidAt || fund.createdAt)}
                          </span>
                          <span>·</span>
                          <span>{providerLabel(fund.provider)}</span>
                          <span>·</span>
                          <span className="font-semibold text-emerald-700">Paid</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#f2e8e0] px-4 pb-4">
                  <Pagination page={ledger.page} totalPages={ledger.totalPages} onChange={setPage} />
                </div>
              </>
            )}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            <strong className="text-[#5b494b]">A note on transparency:</strong> supporter names shown
            in the ledger come from the Hemora profile used at checkout. Hemora is a coordination
            platform and does not provide medical services; Care Fund contributions are voluntary
            community support.
          </p>
        </section>
      </section>
    </div>
  );
}
