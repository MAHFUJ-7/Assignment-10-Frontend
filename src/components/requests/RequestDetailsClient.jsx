"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Droplets,
  HeartHandshake,
  Hospital,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import DonateModal from "@/components/requests/DonateModal";
import Avatar from "@/components/ui/avatar";
import { BloodBadge, RolePill, StatusPill } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { authedFetch } from "@/lib/client-api";
import { REQUEST_STATUSES, STATUS_META } from "@/lib/constants";
import { cn, formatDate, formatDateTime, formatTime } from "@/lib/utils";

function InfoTile({ icon: Icon, label, children }) {
  return (
    <div className="rounded-2xl border border-[#f1e6de] bg-[#fffdfb] p-4">
      <p className="flex items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-coral" />
        {label}
      </p>
      <div className="mt-2 text-sm font-semibold leading-relaxed text-ink">{children}</div>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-5 h-12 w-3/4 max-w-2xl" />
      <Skeleton className="mt-3 h-4 w-56" />
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <Skeleton className="h-64 rounded-[1.5rem]" />
          <Skeleton className="h-44 rounded-[1.5rem]" />
        </div>
        <div className="space-y-5">
          <Skeleton className="h-72 rounded-[1.5rem]" />
          <Skeleton className="h-40 rounded-[1.5rem]" />
        </div>
      </div>
    </div>
  );
}

export default function RequestDetailsClient({ id }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [request, setRequest] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [donateOpen, setDonateOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [working, setWorking] = useState(false);
  const [staffStatus, setStaffStatus] = useState("pending");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await authedFetch(`/api/donation-requests/${id}`);
      setRequest(data.request);
      setStaffStatus(data.request.status);
    } catch (err) {
      setError(err.message || "Could not load this donation request.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!session?.user?.email) return;
    authedFetch("/api/users/me")
      .then((data) => setProfile(data.user))
      .catch(() => {});
  }, [session?.user?.email]);

  const role = profile?.role || "donor";
  const email = String(profile?.email || session?.user?.email || "").toLowerCase();
  const isStaff = role === "admin" || role === "volunteer";
  const isOwner = Boolean(request && email && String(request.requesterEmail).toLowerCase() === email);
  const isAdmin = role === "admin";

  const backHref = isStaff
    ? "/dashboard/all-blood-donation-request"
    : isOwner
      ? "/dashboard/my-donation-requests"
      : "/donation-requests";

  const progress = useMemo(() => {
    if (!request) return 0;
    if (request.status === "pending") return 0;
    if (request.status === "inprogress") return 1;
    if (request.status === "done") return 2;
    return request.donorName ? 1 : 0;
  }, [request]);

  const runStatusUpdate = async (nextStatus) => {
    setWorking(true);
    try {
      const data = await authedFetch(`/api/donation-requests/${request.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setRequest(data.request);
      setStaffStatus(data.request.status);
      toast.success(data.message || "Request status updated.");
      setConfirm(null);
    } catch (err) {
      toast.error(err.message || "Could not update the request status.");
    } finally {
      setWorking(false);
    }
  };

  const handleDelete = async () => {
    setWorking(true);
    try {
      await authedFetch(`/api/donation-requests/${request.id}`, { method: "DELETE" });
      toast.success("Donation request deleted.");
      setConfirm(null);
      router.push(backHref);
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Could not delete the request.");
      setWorking(false);
    }
  };

  if (loading) return <DetailsSkeleton />;

  if (error || !request) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="card-surface p-8 sm:p-10">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold text-ink">
            We couldn&apos;t open this request
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {error || "The request may have been removed by its owner or an administrator."}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={load} className="btn btn-outline btn-sm">
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
            <Link href="/donation-requests" className="btn btn-primary btn-sm">
              Browse open requests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const canEdit = isOwner || isAdmin;
  const canDelete = isOwner || isAdmin;
  const location = `${request.recipientUpazila}, ${request.recipientDistrict}`;
  const steps = [
    { label: "Request posted", hint: formatDateTime(request.createdAt) },
    {
      label: "Donor matched",
      hint: request.donorName ? `${request.donorName} pledged` : "Waiting for a donor",
    },
    { label: "Donation complete", hint: request.status === "done" ? "Completed" : "Awaiting completion" },
  ];

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#f5ece4] to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d5a5c] transition hover:text-wine"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isStaff ? "Back to all requests" : isOwner ? "Back to my requests" : "Back to open requests"}
        </Link>

        <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={request.status} />
              <span className="rounded-full bg-[#f5ebe3] px-3 py-1 text-[0.68rem] font-bold text-[#6b585a]">
                Request #{request.id.slice(-6).toUpperCase()}
              </span>
              {isOwner && (
                <span className="rounded-full bg-coral px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wide text-white">
                  Your request
                </span>
              )}
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.75rem]">
              {request.bloodGroup} blood needed for {request.recipientName}
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Hospital className="h-4 w-4 text-coral" />
                {request.hospitalName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-coral" />
                {location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-coral" />
                {formatDate(request.donationDate)} · {formatTime(request.donationTime)}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-9 grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]">
          {/* Left column */}
          <div className="space-y-5">
            <section className="card-surface overflow-hidden">
              <div className="flex flex-col gap-5 border-b border-[#f1e6de] bg-gradient-to-br from-[#fffaf5] to-[#fdf2ed] p-5 sm:flex-row sm:items-center sm:p-6">
                <BloodBadge group={request.bloodGroup} size="xl" className="!rounded-[1.6rem]" />
                <div className="min-w-0">
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-coral">
                    Patient
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-semibold text-ink">
                    {request.recipientName}
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Needs <strong className="text-wine">{request.bloodGroup}</strong> blood at{" "}
                    <strong className="text-ink">{request.hospitalName}</strong>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-wine px-3 py-1.5 text-xs font-bold text-[#fff7f1]">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDate(request.donationDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-wine ring-1 ring-[#eadfd7]">
                      <Clock className="h-3.5 w-3.5 text-coral" />
                      {formatTime(request.donationTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-wine ring-1 ring-[#eadfd7]">
                      <MapPin className="h-3.5 w-3.5 text-coral" />
                      {location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                <InfoTile icon={Hospital} label="Hospital">
                  {request.hospitalName}
                </InfoTile>
                <InfoTile icon={MapPin} label="District & upazila">
                  {request.recipientDistrict}
                  <span className="block text-xs font-medium text-muted-foreground">
                    {request.recipientUpazila}
                  </span>
                </InfoTile>
                <InfoTile icon={CalendarDays} label="Donation date & time">
                  {formatDate(request.donationDate)}
                  <span className="block text-xs font-medium text-muted-foreground">
                    at {formatTime(request.donationTime)}
                  </span>
                </InfoTile>
                <InfoTile icon={Mail} label="Requested by">
                  {request.requesterName}
                  <a
                    href={`mailto:${request.requesterEmail}`}
                    className="mt-0.5 block truncate text-xs font-medium text-coral hover:underline"
                  >
                    {request.requesterEmail}
                  </a>
                </InfoTile>
                <div className="sm:col-span-2">
                  <InfoTile icon={MapPin} label="Full address">
                    {request.fullAddress}
                  </InfoTile>
                </div>
              </div>
            </section>

            <section className="card-surface p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                  <Droplets className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink">
                    Message from the requester
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Posted {formatDateTime(request.createdAt)}
                  </p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line rounded-2xl border border-[#f2e7df] bg-[#fffaf5] px-4 py-4 text-sm leading-relaxed text-[#463638] sm:px-5">
                {request.requestMessage}
              </p>
            </section>

            <section className="card-surface p-5 sm:p-6">
              <h2 className="font-display text-2xl font-semibold text-ink">Request progress</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Status is updated by the requester, volunteers or admins as the donation moves
                forward.
              </p>

              {request.status === "canceled" ? (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">This request was canceled</p>
                    <p className="mt-0.5 text-xs leading-relaxed">
                      It is no longer accepting donations.{" "}
                      {isStaff
                        ? "Staff can reopen it using the status controls."
                        : "If this was your request, you can create a new one any time."}
                    </p>
                  </div>
                </div>
              ) : (
                <ol className="mt-6 grid gap-4 sm:grid-cols-3">
                  {steps.map((step, index) => {
                    const reached = index <= progress;
                    const current = index === progress;
                    return (
                      <li key={step.label} className="relative">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition",
                              reached
                                ? "bg-wine text-[#fff7f1] shadow-[0_10px_20px_-12px_rgba(76,17,28,0.9)]"
                                : "border border-dashed border-[#d9c8bd] bg-white text-[#a39394]",
                            )}
                          >
                            {reached && index < progress ? (
                              <CheckCircle2 className="h-[1.125rem] w-[1.125rem]" />
                            ) : (
                              index + 1
                            )}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "text-sm font-bold",
                                current ? "text-wine" : reached ? "text-ink" : "text-[#9b8a8c]",
                              )}
                            >
                              {step.label}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {step.hint}
                            </p>
                          </div>
                        </div>
                        {index < steps.length - 1 && (
                          <span
                            className={cn(
                              "absolute left-[1.1rem] top-10 hidden h-[calc(100%-1.2rem)] w-0.5 sm:left-12 sm:top-[1.15rem] sm:block sm:h-0.5 sm:w-[calc(100%-3.4rem)]",
                              reached && index < progress ? "bg-wine/60" : "bg-[#eadfd7]",
                            )}
                          />
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}

              {request.donorName && (
                <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-teal-200/70 bg-teal-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar name={request.donorName} className="h-11 w-11 text-sm" />
                    <div>
                      <p className="text-sm font-bold text-teal-900">{request.donorName}</p>
                      <p className="text-xs text-teal-800">
                        {request.status === "done"
                          ? "Completed this donation"
                          : request.status === "canceled"
                            ? "Had pledged to donate"
                            : "Pledged to donate"}
                      </p>
                    </div>
                  </div>
                  {request.donorEmail && (
                    <a href={`mailto:${request.donorEmail}`} className="btn btn-outline btn-sm">
                      <Mail className="h-3.5 w-3.5" />
                      {request.donorEmail}
                    </a>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Right column */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <section className="card-surface overflow-hidden">
              {request.status === "pending" && !isOwner && (
                <div className="p-5 sm:p-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-coral text-white shadow-[0_14px_26px_-14px_rgba(228,91,78,0.9)]">
                    <HeartHandshake className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
                    You can be the match
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {request.recipientName} needs{" "}
                    <strong className="text-wine">{request.bloodGroup}</strong> blood on{" "}
                    {formatDate(request.donationDate)} at {formatTime(request.donationTime)}. If
                    you are healthy and available, pledge now — the requester will receive your
                    contact details right away.
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-[#5c4a4c]">
                    <li className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
                      Hospital screening ensures it is safe for you to donate.
                    </li>
                    <li className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
                      The donation itself takes only 8–10 minutes.
                    </li>
                  </ul>
                  <Button
                    size="lg"
                    className="mt-5 w-full"
                    onClick={() => setDonateOpen(true)}
                    disabled={!profile}
                  >
                    <HeartHandshake className="h-5 w-5" />
                    Donate Now
                  </Button>
                  {!profile && (
                    <p className="mt-2 text-center text-[0.7rem] text-muted-foreground">
                      Loading your donor details…
                    </p>
                  )}
                </div>
              )}

              {request.status === "pending" && isOwner && (
                <div className="p-5 sm:p-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                    <Clock className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
                    Waiting for a donor
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Your request is live on the public requests page. As soon as a donor pledges,
                    the status changes to In Progress and their contact details appear here.
                  </p>
                  <div className="mt-5 grid gap-2.5">
                    {canEdit && (
                      <Link
                        href={`/dashboard/edit-donation-request/${request.id}`}
                        className="btn btn-outline w-full"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit request
                      </Link>
                    )}
                    {canDelete && (
                      <Button
                        variant="ghost"
                        className="w-full text-rose-600 hover:bg-rose-50"
                        onClick={() =>
                          setConfirm({
                            type: "delete",
                            title: "Delete this request?",
                            description:
                              "Your request will be permanently removed and donors will no longer see it.",
                            confirmLabel: "Delete request",
                            icon: Trash2,
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete request
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {request.status === "inprogress" && (
                <div className="p-5 sm:p-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                    <HeartHandshake className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
                    A donor has stepped up
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {request.donorName ? (
                      <>
                        <strong className="text-ink">{request.donorName}</strong> has pledged to
                        donate for {request.recipientName}. Please coordinate the hospital visit
                        using the contact details below.
                      </>
                    ) : (
                      "A donor has pledged for this request."
                    )}
                  </p>

                  {request.donorEmail && (
                    <a
                      href={`mailto:${request.donorEmail}`}
                      className="mt-4 flex items-center gap-2.5 rounded-2xl border border-[#e6efed] bg-teal-soft/60 px-3.5 py-3 text-xs font-semibold text-teal-900 transition hover:bg-teal-soft"
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                      <span className="truncate">{request.donorEmail}</span>
                    </a>
                  )}

                  {isOwner ? (
                    <div className="mt-5 grid gap-2.5">
                      <Button
                        className="w-full"
                        onClick={() =>
                          setConfirm({
                            type: "done",
                            title: "Mark this request as done?",
                            description:
                              "Confirm that the donation has been completed. This tells everyone the patient has received the blood they needed.",
                            confirmLabel: "Mark as done",
                            icon: CheckCircle2,
                            tone: "success",
                            nextStatus: "done",
                          })
                        }
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark as Done
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                        onClick={() =>
                          setConfirm({
                            type: "cancel",
                            title: "Cancel this request?",
                            description:
                              "If the need has passed or you found blood elsewhere, cancel the request so donors can help others instead.",
                            confirmLabel: "Cancel request",
                            icon: XCircle,
                            nextStatus: "canceled",
                          })
                        }
                      >
                        <XCircle className="h-4 w-4" />
                        Cancel request
                      </Button>
                    </div>
                  ) : isStaff ? (
                    <p className="mt-5 rounded-xl bg-[#f6ede6] px-3.5 py-2.5 text-xs text-[#6b585a]">
                      Use the staff controls below to mark this request done or canceled once the
                      donation is confirmed.
                    </p>
                  ) : (
                    <p className="mt-5 rounded-xl bg-[#f6ede6] px-3.5 py-2.5 text-xs text-[#6b585a]">
                      This request already has a donor. If it falls through, the requester or a
                      coordinator will reopen it to pending.
                    </p>
                  )}
                </div>
              )}

              {request.status === "done" && (
                <div className="p-5 sm:p-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
                    Donation completed
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    This request has been fulfilled. Thank you to{" "}
                    <strong className="text-ink">{request.donorName || "the donor"}</strong> and
                    everyone who helped {request.recipientName} receive blood on time.
                  </p>
                  {request.donorEmail && (
                    <a
                      href={`mailto:${request.donorEmail}`}
                      className="mt-4 flex items-center gap-2.5 rounded-2xl border border-[#e6efed] bg-teal-soft/60 px-3.5 py-3 text-xs font-semibold text-teal-900 transition hover:bg-teal-soft"
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                      <span className="truncate">{request.donorEmail}</span>
                    </a>
                  )}
                  {(isOwner || isAdmin) && (
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {canEdit && (
                        <Link
                          href={`/dashboard/edit-donation-request/${request.id}`}
                          className="btn btn-outline btn-sm"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="btn btn-sm border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                          onClick={() =>
                            setConfirm({
                              type: "delete",
                              title: "Delete this request?",
                              description:
                                "This completed request and its history will be permanently removed.",
                              confirmLabel: "Delete request",
                              icon: Trash2,
                            })
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {request.status === "canceled" && (isOwner || isAdmin) && (
                <div className="p-5 sm:p-6">
                  <h2 className="font-display text-xl font-semibold text-ink">Manage request</h2>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {canEdit && (
                      <Link
                        href={`/dashboard/edit-donation-request/${request.id}`}
                        className="btn btn-outline btn-sm"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className="btn btn-sm border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                        onClick={() =>
                          setConfirm({
                            type: "delete",
                            title: "Delete this request?",
                            description:
                              "This canceled request will be permanently removed from Hemora.",
                            confirmLabel: "Delete request",
                            icon: Trash2,
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>

            {isStaff && (
              <section className="card-surface p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold text-ink">Staff controls</h2>
                  <RolePill role={role} />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  Update this request&apos;s status as a {role}. Setting it back to Pending clears
                  the current donor.
                </p>
                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <select
                    value={staffStatus}
                    onChange={(event) => setStaffStatus(event.target.value)}
                    className="field-input"
                    aria-label="Request status"
                    disabled={working}
                  >
                    {REQUEST_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_META[status].label}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    onClick={() => runStatusUpdate(staffStatus)}
                    disabled={working || staffStatus === request.status}
                    className="sm:shrink-0"
                  >
                    {working ? "Updating…" : "Update status"}
                  </Button>
                </div>
                {isAdmin && (
                  <div className="mt-4 flex flex-wrap gap-2.5 border-t border-[#f0e4dc] pt-4">
                    <Link
                      href={`/dashboard/edit-donation-request/${request.id}`}
                      className="btn btn-outline btn-sm"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit request
                    </Link>
                    <button
                      type="button"
                      className="btn btn-sm border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      onClick={() =>
                        setConfirm({
                          type: "delete",
                          title: "Delete this request?",
                          description:
                            "As an admin you can permanently remove any request. This action cannot be undone.",
                          confirmLabel: "Delete request",
                          icon: Trash2,
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                )}
              </section>
            )}

            <section className="rounded-[1.5rem] bg-[#3a0d16] p-5 text-[#f6e9e2] sm:p-6">
              <h3 className="flex items-center gap-2 font-display text-xl font-semibold">
                <Siren className="h-5 w-5 text-[#ffb4a8]" />
                Urgent need?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#d9bfb9]">
                Hemora is a coordination network, not an emergency service. If the patient&apos;s
                condition is critical, contact the hospital blood bank right away.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <a
                  href="tel:999"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 font-bold transition hover:bg-white/20"
                >
                  <Phone className="h-3.5 w-3.5" />
                  National 999
                </a>
                <a
                  href="tel:16263"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 font-bold transition hover:bg-white/20"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Blood desk 16263
                </a>
              </div>
            </section>
          </aside>
        </div>
      </div>

      <DonateModal
        open={donateOpen}
        onOpenChange={setDonateOpen}
        request={request}
        profile={profile}
        onSuccess={(updated) => {
          if (updated) setRequest(updated);
          setStaffStatus(updated?.status || "inprogress");
        }}
      />

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => {
          if (!open && !working) setConfirm(null);
        }}
        icon={confirm?.icon}
        tone={confirm?.tone || "danger"}
        title={confirm?.title}
        description={confirm?.description}
        confirmLabel={confirm?.confirmLabel}
        cancelLabel={confirm?.type === "done" ? "Not yet" : "Keep it"}
        loading={working}
        onConfirm={() => {
          if (!confirm) return;
          if (confirm.type === "delete") return handleDelete();
          return runStatusUpdate(confirm.nextStatus);
        }}
      />
    </div>
  );
}
