"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  FilePlus2,
  Inbox,
  MapPin,
  Pencil,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import { BloodBadge, StatusPill } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Pagination from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/client-api";
import { STATUS_META } from "@/lib/constants";
import { cn, formatDate, formatTime } from "@/lib/utils";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "inprogress", label: "In Progress" },
  { key: "done", label: "Done" },
  { key: "canceled", label: "Canceled" },
];

const PAGE_SIZE = 8;

export default function MyRequestsClient() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [summary, setSummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [busyId, setBusyId] = useState("");

  const refresh = () => setRefreshKey((value) => value + 1);

  const loadSummary = useCallback(async () => {
    try {
      const data = await authedFetch("/api/donation-requests/my-summary");
      setSummary(data);
    } catch {
      // Summary chips are non-critical; keep the table usable.
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary, refreshKey]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (statusFilter !== "all") params.set("status", statusFilter);
    authedFetch(`/api/donation-requests/my?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setItems(data.items || []);
        setMeta({ total: data.total || 0, page: data.page || 1, totalPages: data.totalPages || 1 });
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load your requests.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, page, refreshKey]);

  const handleStatusFilter = (key) => {
    setStatusFilter(key);
    setPage(1);
  };

  const handleStatusChange = async (request, nextStatus) => {
    setBusyId(request.id);
    try {
      const data = await authedFetch(`/api/donation-requests/${request.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(
        data.message ||
          (nextStatus === "done" ? "Request marked as done. Thank you!" : "Request canceled."),
      );
      setCancelTarget(null);
      refresh();
    } catch (err) {
      toast.error(err.message || "Could not update the request status.");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await authedFetch(`/api/donation-requests/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Donation request deleted.");
      setDeleteTarget(null);
      if (items.length === 1 && page > 1) {
        setPage((value) => value - 1);
      } else {
        setRefreshKey((value) => value + 1);
      }
    } catch (err) {
      toast.error(err.message || "Could not delete the request.");
    } finally {
      setDeleting(false);
    }
  };

  const countFor = (key) => {
    if (!summary) return null;
    if (key === "all") return summary.total;
    return summary.counts?.[key] ?? 0;
  };

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="Donor workspace"
        title="My donation requests"
        description="Track every request you've created, update their status, and keep details accurate for donors."
        actions={
          <Link href="/dashboard/create-donation-request" className="btn btn-primary btn-sm">
            <FilePlus2 className="h-4 w-4" />
            Create request
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = statusFilter === filter.key;
          const count = countFor(filter.key);
          return (
            <button
              key={filter.key}
              type="button"
              onClick={() => handleStatusFilter(filter.key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition",
                active
                  ? "border-wine bg-wine text-[#fff7f1] shadow-[0_12px_24px_-16px_rgba(76,17,28,0.9)]"
                  : "border-[#e7dbd1] bg-[#fffdfb] text-[#5d4b4d] hover:border-coral hover:bg-coral-soft",
              )}
            >
              {filter.label}
              {count !== null && (
                <span
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[0.65rem]",
                    active ? "bg-white/20 text-white" : "bg-[#f3e9e1] text-[#7a686a]",
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="card-surface flex flex-col items-center px-6 py-10 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <RefreshCw className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold text-ink">
            We couldn&apos;t load your requests
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{error}</p>
          <button type="button" onClick={refresh} className="btn btn-outline btn-sm mt-5">
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : loading ? (
        <TableSkeleton rows={5} />
      ) : items.length === 0 ? (
        <div className="card-surface flex flex-col items-center px-6 py-14 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <Inbox className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
            {statusFilter === "all"
              ? "You haven't created any donation request yet"
              : `No ${STATUS_META[statusFilter]?.label || statusFilter} requests`}
          </h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {statusFilter === "all"
              ? "When you need blood for yourself or someone you love, create a request and nearby donors can respond."
              : "Try a different filter to see your other requests."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {statusFilter !== "all" && (
              <button
                type="button"
                onClick={() => handleStatusFilter("all")}
                className="btn btn-outline btn-sm"
              >
                Show all requests
              </button>
            )}
            <Link href="/dashboard/create-donation-request" className="btn btn-primary btn-sm">
              <FilePlus2 className="h-4 w-4" />
              Create request
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card-surface hidden overflow-hidden md:block">
            <div className="pretty-scroll overflow-x-auto">
              <table className="data-table min-w-[860px]">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Blood</th>
                    <th>Location</th>
                    <th>Schedule</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((request) => {
                    const canEdit =
                      request.status === "pending" || request.status === "inprogress";
                    return (
                      <tr key={request.id}>
                        <td>
                          <p className="font-bold text-ink">{request.recipientName}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {request.hospitalName}
                          </p>
                        </td>
                        <td>
                          <BloodBadge group={request.bloodGroup} size="sm" />
                        </td>
                        <td>
                          <p className="font-semibold text-[#4d3b3d]">
                            {request.recipientUpazila}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {request.recipientDistrict}
                          </p>
                        </td>
                        <td>
                          <p className="font-semibold text-[#4d3b3d]">
                            {formatDate(request.donationDate)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatTime(request.donationTime)}
                          </p>
                        </td>
                        <td>
                          <StatusPill status={request.status} />
                          {request.status === "inprogress" &&
                            (request.donorName || request.donorEmail) && (
                              <div className="mt-1.5 max-w-[200px] text-[0.7rem] leading-snug text-muted-foreground">
                                <p className="truncate font-semibold text-teal-800">
                                  Donor: {request.donorName}
                                </p>
                                {request.donorEmail && (
                                  <p className="truncate">{request.donorEmail}</p>
                                )}
                              </div>
                            )}
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-1.5">
                            {request.status === "inprogress" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(request, "done")}
                                  disabled={busyId === request.id}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                                  title="Mark as done"
                                  aria-label={`Mark request for ${request.recipientName} as done`}
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancelTarget(request)}
                                  disabled={busyId === request.id}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                                  title="Cancel request"
                                  aria-label={`Cancel request for ${request.recipientName}`}
                                >
                                  <XCircle className="h-4 w-4" />
                                </button>
                              </>
                            )}
                            <Link
                              href={`/donation-requests/${request.id}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#eadfd7] bg-white text-wine transition hover:bg-coral-soft"
                              title="View details"
                              aria-label={`View request for ${request.recipientName}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            {canEdit && (
                              <Link
                                href={`/dashboard/edit-donation-request/${request.id}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#eadfd7] bg-white text-wine transition hover:bg-coral-soft"
                                title="Edit request"
                                aria-label={`Edit request for ${request.recipientName}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(request)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-white text-rose-600 transition hover:bg-rose-50"
                              title="Delete request"
                              aria-label={`Delete request for ${request.recipientName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-[#f2e8e0] px-4 pb-4">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {items.map((request) => {
              const canEdit =
                request.status === "pending" || request.status === "inprogress";
              return (
                <article key={request.id} className="card-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <BloodBadge group={request.bloodGroup} size="md" />
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-semibold text-ink">
                          {request.recipientName}
                        </h3>
                        <p className="truncate text-xs text-muted-foreground">
                          {request.hospitalName}
                        </p>
                      </div>
                    </div>
                    <StatusPill status={request.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-[#5c4a4c]">
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-coral" />
                      {request.recipientUpazila}, {request.recipientDistrict}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-coral" />
                      {formatDate(request.donationDate)}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-coral" />
                      {formatTime(request.donationTime)}
                    </p>
                    {request.status === "inprogress" &&
                      (request.donorName || request.donorEmail) && (
                        <div className="col-span-2 rounded-xl bg-teal-soft/60 px-3 py-2 text-teal-900">
                          <p className="truncate font-semibold">Donor: {request.donorName}</p>
                          {request.donorEmail && (
                            <p className="truncate text-[0.7rem] text-teal-800">
                              {request.donorEmail}
                            </p>
                          )}
                        </div>
                      )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f1e6de] pt-3.5">
                    <Link
                      href={`/donation-requests/${request.id}`}
                      className="btn btn-outline btn-sm"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                    {canEdit && (
                      <Link
                        href={`/dashboard/edit-donation-request/${request.id}`}
                        className="btn btn-soft btn-sm"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    )}
                    {request.status === "inprogress" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(request, "done")}
                          disabled={busyId === request.id}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Done
                        </Button>
                        <button
                          type="button"
                          onClick={() => setCancelTarget(request)}
                          disabled={busyId === request.id}
                          className="btn btn-sm border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(request)}
                      className="btn btn-sm ml-auto border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
            <div className="card-surface px-4 pb-4 pt-1">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !busyId) setCancelTarget(null);
        }}
        icon={XCircle}
        tone="danger"
        title="Cancel this donation request?"
        description={
          <>
            Mark the request for{" "}
            <strong className="text-ink">{cancelTarget?.recipientName}</strong> at{" "}
            {cancelTarget?.hospitalName} as canceled? Both Done and Cancel buttons will be hidden
            afterward.
          </>
        }
        confirmLabel="Yes, cancel request"
        cancelLabel="Keep in progress"
        loading={Boolean(busyId && cancelTarget && busyId === cancelTarget.id)}
        onConfirm={() => cancelTarget && handleStatusChange(cancelTarget, "canceled")}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Trash2 className="h-5 w-5" />
            </span>
            <DialogTitle>Delete this donation request?</DialogTitle>
            <DialogDescription>
              The request for <strong className="text-ink">{deleteTarget?.recipientName}</strong>{" "}
              at {deleteTarget?.hospitalName} will be permanently removed. Donors will no longer
              be able to see or respond to it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Keep request
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete permanently"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
