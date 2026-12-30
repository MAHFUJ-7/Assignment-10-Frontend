"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, HeartPulse, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { BloodBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authedFetch } from "@/lib/client-api";
import { formatDate, formatTime } from "@/lib/utils";

export default function DonateModal({ open, onOpenChange, request, profile, onSuccess }) {
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setReady(false);
      setError("");
    }
  }, [open]);

  if (!request) return null;

  const handleDonate = async () => {
    if (!ready) {
      setError("Please confirm your availability before donating.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const data = await authedFetch(`/api/donation-requests/${request.id}/donate`, {
        method: "PATCH",
      });
      toast.success(data.message || "Thank you! The request is now in progress.");
      onSuccess?.(data.request);
      onOpenChange(false);
    } catch (err) {
      setError(err.message || "Could not complete your donation pledge. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <HeartPulse className="h-6 w-6" />
          </span>
          <DialogTitle>Donate blood for {request.recipientName}</DialogTitle>
          <DialogDescription>
            You&apos;re about to pledge a donation for this request. The requester will see your
            name and email so they can coordinate with you.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3.5 rounded-2xl border border-[#f0e4dc] bg-[#fbf6f0] p-4">
          <BloodBadge group={request.bloodGroup} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink">{request.hospitalName}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {request.recipientUpazila}, {request.recipientDistrict}
            </p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#5c4a4c]">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-coral" />
                {formatDate(request.donationDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-coral" />
                {formatTime(request.donationTime)}
              </span>
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="donate-name" className="field-label">
              Your name
            </label>
            <input
              id="donate-name"
              value={profile?.name || ""}
              className="field-input"
              readOnly
              disabled
            />
          </div>
          <div>
            <label htmlFor="donate-email" className="field-label">
              Your email
            </label>
            <input
              id="donate-email"
              value={profile?.email || ""}
              className="field-input"
              readOnly
              disabled
            />
          </div>
        </div>
        <p className="!mt-0 text-[0.72rem] text-muted-foreground">
          These details come from your Hemora profile and are shown to the requester as-is.
        </p>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#f0e4dc] bg-white p-3.5 text-xs leading-relaxed text-[#5c4a4c]">
          <input
            type="checkbox"
            checked={ready}
            onChange={(event) => {
              setReady(event.target.checked);
              if (error) setError("");
            }}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#6f1d2b]"
            disabled={submitting}
          />
          <span>
            I confirm I am feeling healthy, meet the hospital&apos;s screening criteria, and can
            attend on the requested date. I understand the hospital will perform a final health
            check before donation.
          </span>
        </label>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {error}
          </p>
        )}

        <div className="flex items-start gap-2.5 rounded-2xl bg-teal-soft/60 px-3.5 py-3 text-[0.72rem] leading-relaxed text-teal">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Donating is safe: equipment is sterile and single-use. Eat well and hydrate before
            you go.
          </span>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Not now
          </Button>
          <Button size="sm" onClick={handleDonate} disabled={submitting || !profile}>
            <HeartPulse className="h-4 w-4" />
            {submitting ? "Pledging…" : "Donate Now"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
