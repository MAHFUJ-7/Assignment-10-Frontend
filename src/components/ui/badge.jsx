import { ROLE_LABELS, ROLE_META, STATUS_META, USER_STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function StatusPill({ status, className }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em]",
        meta.pill,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function RolePill({ role, className }) {
  const key = ROLE_META[role] ? role : "donor";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em]",
        ROLE_META[key],
        className,
      )}
    >
      {ROLE_LABELS[key]}
    </span>
  );
}

export function UserStatusPill({ status = "active", className }) {
  const meta = USER_STATUS_META[status] || USER_STATUS_META.active;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.06em]",
        meta.pill,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function BloodBadge({ group, size = "md", className }) {
  const sizes = {
    sm: "h-9 w-9 text-xs",
    md: "h-11 w-11 text-sm",
    lg: "h-16 w-16 text-xl",
    xl: "h-24 w-24 text-3xl",
  };
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7d2334] to-[#4c111c] font-display font-bold text-[#fff7f1] shadow-[0_12px_24px_-14px_rgba(76,17,28,0.9)]",
        sizes[size] || sizes.md,
        className,
      )}
    >
      {group || "—"}
    </span>
  );
}
