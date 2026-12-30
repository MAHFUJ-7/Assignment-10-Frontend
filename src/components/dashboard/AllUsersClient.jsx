"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  CircleCheck,
  MoreVertical,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import Avatar from "@/components/ui/avatar";
import { BloodBadge, RolePill, UserStatusPill } from "@/components/ui/badge";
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
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Pagination from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/client-api";
import { ROLE_LABELS } from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";

const STATUS_TABS = [
  { key: "all", label: "All users" },
  { key: "active", label: "Active" },
  { key: "blocked", label: "Blocked" },
];

const PAGE_SIZE = 8;

function buildAction(target, kind, nextValue) {
  if (kind === "status") {
    const blocking = nextValue === "blocked";
    return {
      target,
      kind,
      nextValue,
      title: blocking ? "Block this user?" : "Unblock this user?",
      description: blocking
        ? `${target.name} will be signed out immediately and won't be able to sign in, post requests, or appear in donor search until unblocked.`
        : `${target.name} will regain access to Hemora and appear in donor search again if their profile is complete.`,
      confirmLabel: blocking ? "Block user" : "Unblock user",
      danger: blocking,
    };
  }
  const promoting = nextValue === "admin";
  return {
    target,
    kind,
    nextValue,
    title: promoting ? "Make this user an admin?" : "Promote to volunteer?",
    description: promoting
      ? `${target.name} will get full administrator access: manage all users, all requests, contact messages, and view every dashboard statistic. Admin role cannot be reverted from the dashboard.`
      : `${target.name} will be able to view all donation requests, update request statuses, and access staff dashboard statistics.`,
    confirmLabel: promoting ? "Make admin" : "Make volunteer",
    danger: promoting,
  };
}

function UserMenu({ target, currentEmail, onAction }) {
  const isSelf = String(target.email).toLowerCase() === String(currentEmail).toLowerCase();
  const isBlocked = target.status === "blocked";
  const canPromoteVolunteer = target.role === "donor";
  const canPromoteAdmin = target.role === "donor" || target.role === "volunteer";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#eadfd7] bg-white text-[#5d4b4d] transition hover:border-coral hover:bg-coral-soft hover:text-wine data-[state=open]:bg-coral-soft"
          aria-label={`Actions for ${target.name}`}
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          {isSelf ? "Your account" : "Manage user"}
        </DropdownMenuLabel>
        {isSelf ? (
          <DropdownMenuItem disabled>You can&apos;t modify your own account</DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuItem
              onSelect={() =>
                onAction(buildAction(target, "status", isBlocked ? "active" : "blocked"))
              }
              variant={isBlocked ? "default" : "danger"}
            >
              {isBlocked ? (
                <CircleCheck className="h-4 w-4" />
              ) : (
                <Ban className="h-4 w-4" />
              )}
              {isBlocked ? "Unblock user" : "Block user"}
            </DropdownMenuItem>
            {(canPromoteVolunteer || canPromoteAdmin) && <DropdownMenuSeparator />}
            {canPromoteVolunteer && (
              <DropdownMenuItem
                onSelect={() => onAction(buildAction(target, "role", "volunteer"))}
              >
                <UserCog className="h-4 w-4" />
                Make volunteer
              </DropdownMenuItem>
            )}
            {canPromoteAdmin && (
              <DropdownMenuItem onSelect={() => onAction(buildAction(target, "role", "admin"))}>
                <ShieldCheck className="h-4 w-4" />
                Make admin
              </DropdownMenuItem>
            )}
            {target.role === "admin" && (
              <DropdownMenuItem disabled>Admins keep their role</DropdownMenuItem>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function AllUsersClient({ currentUserEmail }) {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [action, setAction] = useState(null);
  const [working, setWorking] = useState(false);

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
    if (statusTab !== "all") params.set("status", statusTab);
    if (searchQuery) params.set("search", searchQuery);
    try {
      const data = await authedFetch(`/api/users?${params.toString()}`);
      setUsers(data.items || []);
      setMeta({ total: data.total || 0, page: data.page || 1, totalPages: data.totalPages || 1 });
    } catch (err) {
      setError(err.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [page, statusTab, searchQuery]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const handleStatusTab = (key) => {
    setStatusTab(key);
    setPage(1);
  };

  const confirmAction = async () => {
    if (!action) return;
    setWorking(true);
    try {
      const path =
        action.kind === "status"
          ? `/api/users/${action.target.id}/status`
          : `/api/users/${action.target.id}/role`;
      const body =
        action.kind === "status" ? { status: action.nextValue } : { role: action.nextValue };
      const data = await authedFetch(path, { method: "PATCH", body: JSON.stringify(body) });
      toast.success(data.message || "User updated successfully.");
      setAction(null);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      toast.error(err.message || "Could not update the user.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="Admin · People"
        title="All users"
        description="Search every Hemora account, block or unblock access, and promote donors to volunteers or administrators."
      />

      <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSearchQuery(searchInput.trim());
            setPage(1);
          }}
          className="relative w-full sm:max-w-sm"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39394]" />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name or email…"
            className="field-input !pl-10 !pr-10"
            aria-label="Search users"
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
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleStatusTab(tab.key)}
              className={cn(
                "rounded-full border px-3.5 py-2 text-xs font-bold transition",
                statusTab === tab.key
                  ? "border-wine bg-wine text-[#fff7f1]"
                  : "border-[#e7dbd1] bg-[#fffdfb] text-[#5d4b4d] hover:border-coral hover:bg-coral-soft",
              )}
            >
              {tab.label}
            </button>
          ))}
          <span className="ml-1 hidden text-xs text-muted-foreground sm:inline">
            {meta.total} {meta.total === 1 ? "user" : "users"}
          </span>
        </div>
      </div>

      {error ? (
        <div className="card-surface flex flex-col items-center px-6 py-10 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <RefreshCw className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold text-ink">
            We couldn&apos;t load users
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
      ) : users.length === 0 ? (
        <div className="card-surface flex flex-col items-center px-6 py-14 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <Users className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold text-ink">No users found</h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {searchQuery
              ? `No accounts match “${searchQuery}”. Try a different name or email.`
              : `There are no ${statusTab === "all" ? "" : statusTab} users to show right now.`}
          </p>
          {(searchQuery || statusTab !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setSearchQuery("");
                setStatusTab("all");
                setPage(1);
              }}
              className="btn btn-outline btn-sm mt-5"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card-surface hidden overflow-hidden md:block">
            <div className="pretty-scroll overflow-x-auto">
              <table className="data-table min-w-[900px]">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Blood group</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar src={user.image} name={user.name} className="h-10 w-10 text-xs" />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-bold text-ink">
                              <span className="truncate">{user.name}</span>
                              {String(user.email).toLowerCase() ===
                                String(currentUserEmail).toLowerCase() && (
                                <span className="rounded-full bg-coral-soft px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-wine">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <RolePill role={user.role} />
                      </td>
                      <td>
                        {user.bloodGroup ? (
                          <BloodBadge group={user.bloodGroup} size="sm" />
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td>
                        {user.district ? (
                          <>
                            <p className="font-semibold text-[#4d3b3d]">{user.upazila}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">{user.district}</p>
                          </>
                        ) : (
                          <span className="text-muted-foreground">Not set</span>
                        )}
                      </td>
                      <td>
                        <UserStatusPill status={user.status} />
                      </td>
                      <td className="text-xs text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <UserMenu
                            target={user}
                            currentEmail={currentUserEmail}
                            onAction={setAction}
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

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {users.map((user) => (
              <article key={user.id} className="card-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={user.image} name={user.name} className="h-11 w-11 text-sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <UserMenu target={user} currentEmail={currentUserEmail} onAction={setAction} />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <RolePill role={user.role} />
                  <UserStatusPill status={user.status} />
                  {user.bloodGroup && <BloodBadge group={user.bloodGroup} size="sm" />}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#f1e6de] pt-3 text-xs text-muted-foreground">
                  <span>
                    {user.district ? `${user.upazila}, ${user.district}` : "Location not set"}
                  </span>
                  <span>Joined {formatDate(user.createdAt)}</span>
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
        open={Boolean(action)}
        onOpenChange={(open) => {
          if (!open && !working) setAction(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <span
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-2xl",
                action?.danger ? "bg-rose-50 text-rose-600" : "bg-teal-soft text-teal",
              )}
            >
              {action?.kind === "role" ? (
                <ShieldCheck className="h-5 w-5" />
              ) : action?.nextValue === "blocked" ? (
                <Ban className="h-5 w-5" />
              ) : (
                <CircleCheck className="h-5 w-5" />
              )}
            </span>
            <DialogTitle>{action?.title}</DialogTitle>
            <DialogDescription>{action?.description}</DialogDescription>
          </DialogHeader>
          {action && (
            <div className="flex items-center gap-3 rounded-2xl border border-[#f0e4dc] bg-[#fbf6f0] px-4 py-3 text-xs">
              <span className="font-semibold text-ink">{action.target.name}</span>
              <span className="text-muted-foreground">{action.target.email}</span>
              <span className="ml-auto rounded-full bg-white px-2.5 py-1 font-bold text-wine">
                {action.kind === "role"
                  ? `${ROLE_LABELS[action.target.role]} → ${ROLE_LABELS[action.nextValue]}`
                  : action.nextValue === "blocked"
                    ? "Active → Blocked"
                    : "Blocked → Active"}
              </span>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAction(null)}
              disabled={working}
            >
              Cancel
            </Button>
            <Button
              variant={action?.danger ? "danger" : "primary"}
              size="sm"
              onClick={confirmAction}
              disabled={working}
            >
              {working ? "Updating…" : action?.confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
