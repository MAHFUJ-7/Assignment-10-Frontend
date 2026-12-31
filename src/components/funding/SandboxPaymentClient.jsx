"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  FlaskConical,
  HeartHandshake,
  Loader2,
  Lock,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/client-api";
import { DropMark } from "@/components/ui/logo";
import { cn, formatCurrency } from "@/lib/utils";

const METHODS = [
  {
    id: "card",
    label: "Card",
    hint: "Visa · Mastercard · Amex (simulated)",
    icon: CreditCard,
  },
  {
    id: "bkash",
    label: "bKash",
    hint: "Mobile wallet (simulated)",
    icon: Smartphone,
  },
  {
    id: "nagad",
    label: "Nagad",
    hint: "Mobile wallet (simulated)",
    icon: Wallet,
  },
];

function formatPaidAt(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })} · ${date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
}

function StateCard({ icon: Icon, tone = "rose", title, description, children }) {
  const toneClass =
    tone === "rose"
      ? "bg-rose-50 text-rose-600"
      : tone === "amber"
        ? "bg-amber-50 text-amber-700"
        : "bg-coral-soft text-coral";
  return (
    <div className="card-surface mx-auto max-w-xl p-8 text-center sm:p-10">
      <span
        className={cn(
          "mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl",
          toneClass,
        )}
      >
        <Icon className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-display text-3xl font-semibold text-ink">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-2.5">{children}</div>
    </div>
  );
}

function ReceiptRow({ label, children, strong }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-right font-semibold text-ink",
          strong && "font-display text-lg font-bold text-wine",
        )}
      >
        {children}
      </span>
    </div>
  );
}

export default function SandboxPaymentClient({ user }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fundId = searchParams.get("fund_id");

  const [fund, setFund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [method, setMethod] = useState("card");
  const [paying, setPaying] = useState(false);
  const [justPaid, setJustPaid] = useState(false);

  const load = useCallback(async () => {
    if (!fundId) {
      setLoading(false);
      setError("This checkout link is missing a funding reference.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await authedFetch(`/api/funds/${encodeURIComponent(fundId)}`);
      setFund(data.fund);
    } catch (err) {
      setError(err.message || "We couldn't find this funding record.");
    } finally {
      setLoading(false);
    }
  }, [fundId]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePay = async () => {
    if (!fund) return;
    setPaying(true);
    try {
      const data = await authedFetch("/api/funds/sandbox-confirm", {
        method: "POST",
        body: JSON.stringify({ fundId: fund.id }),
      });
      setFund((prev) => ({ ...prev, ...data.fund }));
      setJustPaid(true);
      toast.success(data.message || "Payment confirmed. Thank you!");
    } catch (err) {
      toast.error(err.message || "The sandbox payment could not be completed.");
    } finally {
      setPaying(false);
    }
  };

  /* --------------------------------- Loading -------------------------------- */
  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-5 h-10 w-2/3 max-w-md" />
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <Skeleton className="h-[360px] rounded-[1.6rem]" />
          <Skeleton className="h-[360px] rounded-[1.6rem]" />
        </div>
      </div>
    );
  }

  /* ---------------------------------- Error --------------------------------- */
  if (error || !fund) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <StateCard
          icon={ShieldAlert}
          title="Checkout could not be opened"
          description={
            error ||
            "This funding record doesn't exist or belongs to another account. Start a new contribution from the Care Fund page."
          }
        >
          <button type="button" onClick={load} className="btn btn-outline btn-sm">
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
          <Link href="/funding" className="btn btn-primary btn-sm">
            Back to Care Fund
          </Link>
        </StateCard>
      </div>
    );
  }

  /* --------------------------------- Success -------------------------------- */
  const isPaid = fund.paymentStatus === "paid";

  if (isPaid) {
    return (
      <div className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#eaf5f2] to-transparent" />
        <div className="relative mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="card-surface overflow-hidden">
            <div className="relative bg-gradient-to-br from-[#15443f] via-[#1f6f68] to-[#2b8c82] px-6 py-9 text-center text-[#f0fbf8]">
              <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" />
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
              <span className="relative mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
                <CheckCircle2 className="h-9 w-9" />
              </span>
              <p className="relative mt-4 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[#b7e6de]">
                {justPaid ? "Sandbox payment successful" : "Already paid"}
              </p>
              <h1 className="relative mt-1.5 font-display text-4xl font-semibold">
                {formatCurrency(fund.amount)}
              </h1>
              <p className="relative mt-2 text-sm text-[#d3f0eb]">
                {justPaid
                  ? "Thank you for supporting the Hemora Care Fund."
                  : "This contribution has already been confirmed and added to the ledger."}
              </p>
            </div>

            <div className="p-6 sm:p-8">
              <div className="divide-y divide-[#f0e4dc]">
                <ReceiptRow label="Supporter">{fund.userName}</ReceiptRow>
                <ReceiptRow label="Email">{fund.userEmail || user?.email}</ReceiptRow>
                <ReceiptRow label="Amount" strong>
                  {formatCurrency(fund.amount)}
                </ReceiptRow>
                <ReceiptRow label="Method">
                  {fund.provider === "stripe" ? "Card · Stripe" : "Sandbox demo payment"}
                </ReceiptRow>
                <ReceiptRow label="Status">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Paid
                  </span>
                </ReceiptRow>
                <ReceiptRow label="Paid on">{formatPaidAt(fund.paidAt)}</ReceiptRow>
                <ReceiptRow label="Reference">
                  <span className="font-mono text-xs">#{fund.id}</span>
                </ReceiptRow>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#f0e4dc] bg-[#fbf6f0] px-4 py-3 text-xs leading-relaxed text-[#7a686a]">
                <ReceiptText className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                Your contribution now appears in the Care Fund ledger and counts towards this
                season&apos;s goal. Keep this reference for your records.
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <Link href="/donation-requests" className="btn btn-outline btn-sm">
                  Browse open requests
                </Link>
                <Link href="/funding" className="btn btn-primary btn-sm">
                  <HeartHandshake className="h-4 w-4" />
                  Back to Care Fund
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------- Stripe mismatch ------------------------------- */
  if (fund.provider !== "sandbox") {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <StateCard
          icon={ShieldAlert}
          tone="amber"
          title="This payment uses Stripe checkout"
          description="This contribution was created for Stripe's hosted checkout and cannot be completed on the sandbox screen. Start a new contribution from the Care Fund page or finish the Stripe session from your original checkout tab."
        >
          <Link href="/funding" className="btn btn-primary btn-sm">
            Back to Care Fund
          </Link>
        </StateCard>
      </div>
    );
  }

  /* -------------------------------- Pending -------------------------------- */
  const methodMeta = METHODS.find((item) => item.id === method) || METHODS[0];

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#f5ece4] to-transparent" />
      <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <button
          type="button"
          onClick={() => router.push("/funding")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d5a5c] transition hover:text-wine"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Care Fund
        </button>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-amber-800">
              <FlaskConical className="h-3.5 w-3.5" />
              Sandbox checkout · demo mode
            </span>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.65rem]">
              Complete your contribution
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Stripe keys aren&apos;t configured on this server, so Hemora is using its built-in
              sandbox checkout. It mirrors the real flow end-to-end — no real money moves.
            </p>
          </div>
        </div>

        <div className="mt-8 grid items-start gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Order summary */}
          <section className="card-surface overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[#f1e6de] bg-[#fffaf5] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-wine text-[#fff7f1]">
                  <DropMark className="h-5 w-5 rounded-xl" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">Hemora Care Fund</p>
                  <p className="text-[0.7rem] text-muted-foreground">Contribution · one-time</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[0.65rem] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <Lock className="h-3 w-3" />
                Secure
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <div className="rounded-2xl border border-[#f0e4dc] bg-[#fbf6f0] p-4 text-center">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  Amount due
                </p>
                <p className="mt-1.5 font-display text-5xl font-semibold tracking-[-0.02em] text-wine">
                  {formatCurrency(fund.amount)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">BDT · {fund.currency}</p>
              </div>

              <div className="mt-5 divide-y divide-[#f2e8e0] text-sm">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-muted-foreground">Supporter</span>
                  <span className="text-right font-semibold text-ink">{fund.userName}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-muted-foreground">Email</span>
                  <span className="truncate text-right font-semibold text-ink">
                    {fund.userEmail || user?.email}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-muted-foreground">Contribution</span>
                  <span className="font-semibold text-ink">{formatCurrency(fund.amount)}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-muted-foreground">Processing fee</span>
                  <span className="font-semibold text-emerald-700">৳0</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-3">
                  <span className="font-bold text-ink">Total</span>
                  <span className="font-display text-2xl font-bold text-wine">
                    {formatCurrency(fund.amount)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
                <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Sandbox mode.</strong> Pressing &ldquo;Pay&rdquo; marks this record as
                  paid instantly so you can explore the full funding ledger without a payment
                  provider.
                </span>
              </div>
            </div>
          </section>

          {/* Payment panel */}
          <section className="card-surface p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                <CreditCard className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">Payment method</h2>
                <p className="text-xs text-muted-foreground">
                  Pick a simulated method to continue.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Payment method">
              {METHODS.map(({ id, label, hint, icon: Icon }) => {
                const active = method === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setMethod(id)}
                    disabled={paying}
                    className={cn(
                      "flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition",
                      active
                        ? "border-wine bg-[#fbf4ee] shadow-[0_14px_28px_-22px_rgba(76,17,28,0.9)]"
                        : "border-[#eadfd7] bg-white hover:border-coral hover:bg-coral-soft/40",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                        active ? "bg-wine text-[#fff7f1]" : "bg-[#f6ede6] text-[#7a686a]",
                      )}
                    >
                      <Icon className="h-[1.125rem] w-[1.125rem]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-ink">{label}</span>
                      <span className="block text-[0.7rem] text-muted-foreground">{hint}</span>
                    </span>
                    <span
                      className={cn(
                        "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                        active ? "border-wine bg-wine" : "border-[#d9c8bd] bg-white",
                      )}
                      aria-hidden="true"
                    >
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Fake card preview */}
            <div className="mt-5 rounded-2xl bg-gradient-to-br from-[#2c0a12] via-[#4c111c] to-[#6f1d2b] p-5 text-[#fff7f1] shadow-[0_24px_44px_-28px_rgba(60,15,24,0.9)]">
              <div className="flex items-center justify-between">
                <span className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#e6c3bb]">
                  {methodMeta.label} · sandbox
                </span>
                <ShieldCheck className="h-4 w-4 text-[#ffb4a8]" />
              </div>
              <p className="mt-4 font-mono text-lg tracking-[0.18em] text-white/90">
                •••• •••• •••• 4242
              </p>
              <div className="mt-4 flex items-end justify-between text-[0.68rem] text-[#e6c3bb]">
                <span className="font-semibold uppercase tracking-[0.12em] text-white/90">
                  {fund.userName}
                </span>
                <span>12 / 30</span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <Button size="lg" className="w-full" onClick={handlePay} disabled={paying}>
                {paying ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Processing sandbox payment…
                  </>
                ) : (
                  <>
                    <Lock className="h-[1.125rem] w-[1.125rem]" />
                    Pay {formatCurrency(fund.amount)} in sandbox
                  </>
                )}
              </Button>
              <Link
                href="/funding"
                className={cn(
                  "btn btn-ghost w-full text-rose-600 hover:bg-rose-50",
                  paying && "pointer-events-none opacity-50",
                )}
              >
                <XCircle className="h-4 w-4" />
                Cancel and return to Care Fund
              </Link>
            </div>

            <p className="mt-4 flex items-start gap-2 text-[0.7rem] leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
              This is a demonstration checkout. No card is charged, no wallet is debited, and no
              financial details are stored. Configure Stripe keys on the server to switch to live
              Stripe Checkout automatically.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
