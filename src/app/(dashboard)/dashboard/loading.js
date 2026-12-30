import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="dashboard-page" role="status" aria-live="polite">
      <div className="space-y-3">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="card-surface p-5">
            <Skeleton className="h-10 w-10 rounded-2xl" />
            <Skeleton className="mt-4 h-8 w-20" />
            <Skeleton className="mt-2 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="card-surface p-5 sm:p-6">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="mt-2 h-3 w-56" />
          <Skeleton className="mt-5 h-64 w-full rounded-2xl" />
        </div>
        <div className="card-surface p-5 sm:p-6">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="mt-2 h-3 w-48" />
          <Skeleton className="mt-5 h-44 w-full rounded-2xl" />
        </div>
      </div>
      <span className="sr-only">Loading your dashboard…</span>
    </div>
  );
}
