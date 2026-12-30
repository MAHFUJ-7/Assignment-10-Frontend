"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ClipboardList,
  Eye,
  MoreVertical,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import { BloodBadge, StatusPill } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Pagination from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/client-api";
import { REQUEST_STATUSES, STATUS_META } from "@/lib/constants";
import { cn, formatDate, formatTime } from "@/lib/utils";

const FILTERS = [{ key: "all", label: "All" }, ...REQUEST_STATUSES.map((status) => ({ key: status, label: STATUS_META[status].label }))];

const PAGE_SIZE = 8;

function RowActions({ request, role, onStatusChange, onDelete, busy }) {
  const isAdmin = role === "admin";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={busy}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#eadfd7] bg-white text-[#5d4b4d] transition hover:border-coral hover:bg-coral-soft hover:text-wine disabled:cursor-wait disabled:opacity-50 data-[state=open]:bg-coral-soft"
          aria-label={`Actions for request by ${request.requesterName}`}
        >
          {busy ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <MoreVertical className="h-4 w-4" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem asChild>
          <Link href={`/donation-requests/${request.id}`}>
            <Eye className="h-4 w-4" />
            View details
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuLabel>Update status</DropdownMenuLabel>
        {REQUEST_STATUSES.map((status) => {
          const meta = STATUS_META[status];
          const current = request.status === status;
          return (
            <DropdownMenuItem
              key={status}
              disabled={current}
              onSelect={() => {
                if (!current) onStatusChange(request, status);
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: meta.chart }}
              />
              {meta.label}
              {current && <Check className="ml-auto h-4 w-4 text-coral" />}
            </DropdownMenuItem>
          );
        })}

        {isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/edit-donation-request/${request.id}`}>
                <Pencil className="h-4 w-4" />
                Edit request
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem variant="danger" onSelect={() => onDelete(request)}>
              <Trash2 className="h-4 w-4" />
              Delete request
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RequestSummary({ request }) {
  return (
    <>
      <p className="font-bold text-ink">{request.recipientName}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{request.hospitalName}</p>
      <p className="mt-1 text-[0.7rem] text-muted-foreground">
        by {request.requesterName} · {request.requesterEmail}
      </p>
    </>
  );
}

export default function AllRequestsClient({ role }) {
  const [requests, setRequests] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (searchQuery) params.set("search", searchQuery);
    try {
      const data = await authedFetch(`/api/donation-requests?${params.toString()}`);
      setRequests(data.items || []);
      setMeta({ total: data.total || 0, page: data.page || 1, totalPages: data.totalPages || 1 });
    } catch (err) {
      setError(err.message || "Could not load donation requests.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, searchQuery]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const handleStatusChange = async (request, nextStatus) => {
    setBusyId(request.id);
    try {
      const data = await authedFetch(`/api/donation-requests/${request.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(data.message || `Status updated to ${STATUS_META[nextStatus]?.label}.`);
      setRefreshKey((value) => value + 1);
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
      if (requests.length === 1 && page > 1) {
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

  const clearFilters = () => {
    setSearchInput("");
    setSearchQuery("");
    setStatusFilter("all");
    setPage(1);
  };

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={role === "admin" ? "Admin · Requests" : "Volunteer · Requests"}
        title="All blood donation requests"
        description={
          role === "admin"
            ? "Review every request across Hemora. Update statuses, edit details, or remove requests that are no longer valid."
            : "Review every request across Hemora and keep statuses accurate so donors and families always know where things stand."
        }
      />

      <div className="flex items-start gap-2.5 rounded-2xl border border-[#f0e4dc] bg-[#fffdfb] px-4 py-3 text-xs leading-relaxed text-[#7a686a]">
        <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
        {role === "admin" ? (
          <span>
            As an <strong className="text-ink">admin</strong> you can update any status, edit or
            delete requests.
          </span>
        ) : (
          <span>
            As a <strong className="text-ink">volunteer</strong> you can update the status of any
            request. Editing and deleting remain admin-only.
          </span>
        )}
      </div>

      <div className="card-surface flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSearchQuery(searchInput.trim());
            setPage(1);
          }}
          className="relative w-full lg:max-w-sm"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39394]" />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search recipient, hospital or requester…"
            className="field-input !pl-10 !pr-10"
            aria-label="Search requests"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8a7779] transition hover:bg-coral-soft hover:text-wine"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => {
                setStatusFilter(filter.key);
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-3.5 py-2 text-xs font-bold transition",
                statusFilter === filter.key
                  ? "border-wine bg-wine text-[#fff7f1]"
                  : "border-[#e7dbd1] bg-[#fffdfb] text-[#5d4b4d] hover:border-coral hover:bg-coral-soft",
              )}
            >
              {filter.label}
            </button>
          ))}
          <span className="ml-1 hidden text-xs text-muted-foreground xl:inline">
            {meta.total} {meta.total === 1 ? "request" : "requests"}
          </span>
        </div>
      </div>

      {error ? (
        <div className="card-surface flex flex-col items-center px-6 py-10 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <RefreshCw className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold text-ink">
            We couldn&apos;t load requests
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
        <TableSkeleton rows={5} />
      ) : requests.length === 0 ? (
        <div className="card-surface flex flex-col items-center px-6 py-14 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <ClipboardList className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
            No donation requests found
          </h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {searchQuery || statusFilter !== "all"
              ? "No requests match the current search and status filters."
              : "No one has posted a donation request yet."}
          </p>
          {(searchQuery || statusFilter !== "all") && (
            <button type="button" onClick={clearFilters} className="btn btn-outline btn-sm mt-5">
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card-surface hidden overflow-hidden lg:block">
            <div className="pretty-scroll overflow-x-auto">
              <table className="data-table min-w-[1040px]">
                <thead>
                  <tr>
                    <th>Request</th>
                    <th>Blood</th>
                    <th>Location</th>
                    <th>Schedule</th>
                    <th>Donor</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id}>
                      <td className="max-w-[260px]">
                        <RequestSummary request={request} />
                      </td>
                      <td>
                        <BloodBadge group={request.bloodGroup} size="sm" />
                      </td>
                      <td>
                        <p className="font-semibold text-[#4d3b3d]">{request.recipientUpazila}</p>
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
                      <td className="max-w-[180px]">
                        {request.donorName ? (
                          <>
                            <p className="truncate font-semibold text-teal">
                              {request.donorName}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {request.donorEmail}
                            </p>
                          </>
                        ) : (
                          <span className="text-muted-foreground">No donor yet</span>
                        )}
                      </td>
                      <td>
                        <StatusPill status={request.status} />
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <RowActions
                            request={request}
                            role={role}
                            onStatusChange={handleStatusChange}
                            onDelete={setDeleteTarget}
                            busy={busyId === request.id}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-[#f2e8e0] px-4 pb-4">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
            </div>
          </div>

          {/* Mobile / tablet cards */}
          <div className="space-y-3 lg:hidden">
            {requests.map((request) => (
              <article key={request.id} className="card-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <BloodBadge group={request.bloodGroup} size="md" />
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold leading-tight text-ink">
                        {request.recipientName}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {request.hospitalName}
                      </p>
                      <p className="mt-1 text-[0.7rem] text-muted-foreground">
                        by {request.requesterName} · {request.requesterEmail}
                      </p>
                    </div>
                  </div>
                  <RowActions
                    request={request}
                    role={role}
                    onStatusChange={handleStatusChange}
                    onDelete={setDeleteTarget}
                    busy={busyId === request.id}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <StatusPill status={request.status} />
                  <span className="rounded-full bg-[#f6ede6] px-2.5 py-1 text-[0.68rem] font-semibold text-[#6b585a]">
                    {request.recipientUpazila}, {request.recipientDistrict}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#f1e6de] pt-3 text-xs text-[#5c4a4c]">
                  <span className="font-semibold">
                    {formatDate(request.donationDate)} · {formatTime(request.donationTime)}
                  </span>
                  {request.donorName ? (
                    <span className="truncate text-teal">Donor: {request.donorName}</span>
                  ) : (
                    <span className="text-muted-foreground">No donor yet</span>
                  )}
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <Link
                    href={`/donation-requests/${request.id}`}
                    className="btn btn-outline btn-sm"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View details
                  </Link>
                </div>
              </article>
            ))}
            <div className="card-surface px-4 pb-4 pt-1">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
            </div>
          </div>
        </>
      )}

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
              The request for{" "}
              <strong className="text-ink">{deleteTarget?.recipientName}</strong> at{" "}
              {deleteTarget?.hospitalName} (submitted by {deleteTarget?.requesterName}) will be
              permanently removed for everyone.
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
