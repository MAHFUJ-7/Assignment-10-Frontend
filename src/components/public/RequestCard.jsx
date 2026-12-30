import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock, MapPin, Hospital } from "lucide-react";
import { BloodBadge, StatusPill } from "@/components/ui/badge";
import { formatDate, formatTime } from "@/lib/utils";

export default function RequestCard({ request, compact = false }) {
  if (!request) return null;
  const location = [request.recipientUpazila, request.recipientDistrict]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="card-surface group relative flex h-full flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-coral/30 hover:shadow-[0_28px_55px_-32px_rgba(76,17,28,0.55)] sm:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-coral-soft opacity-70 transition group-hover:scale-125" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <BloodBadge group={request.bloodGroup} size={compact ? "md" : "lg"} />
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-coral">
              Needs {request.bloodGroup} blood
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold leading-tight text-ink">
              {request.recipientName}
            </h3>
          </div>
        </div>
        <StatusPill status={request.status} />
      </div>

      <div className="relative mt-5 space-y-2.5 text-sm text-[#5c4a4c]">
        <p className="flex items-start gap-2.5">
          <Hospital className="mt-0.5 h-4 w-4 shrink-0 text-wine/70" />
          <span>
            <span className="font-semibold text-ink">{request.hospitalName}</span>
          </span>
        </p>
        <p className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-wine/70" />
          <span>{location || "Location shared on details"}</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-[0.82rem]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <CalendarDays className="h-4 w-4 text-coral" />
            {formatDate(request.donationDate)}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Clock className="h-4 w-4 text-coral" />
            {formatTime(request.donationTime)}
          </span>
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-[#f1e6de] pt-4">
        <span className="text-xs text-muted-foreground">
          {request.status === "pending"
            ? "Be the match this patient is waiting for."
            : "View details to learn more."}
        </span>
        <Link
          href={`/donation-requests/${request.id}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-wine-soft px-3.5 py-2 text-xs font-bold text-wine transition hover:bg-wine hover:text-white"
        >
          View details
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
