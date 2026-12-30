"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ClipboardList,
  CircleDollarSign,
  FilePlus2,
  HeartHandshake,
  Inbox,
  LayoutDashboard,
  MessageSquareText,
  RefreshCw,
  Search,
  Timer,
  UserRound,
  Users,
} from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import Avatar from "@/components/ui/avatar";
import { BloodBadge, RolePill, StatusPill } from "@/components/ui/badge";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/client-api";
import { ROLE_LABELS, STATUS_META } from "@/lib/constants";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";

const TONE_STYLES = {
  wine: "bg-wine text-[#fff7f1]",
  coral: "bg-coral-soft text-coral",
  amber: "bg-amber-50 text-amber-700",
  sky: "bg-sky-50 text-sky-700",
  teal: "bg-teal-soft text-teal",
  rose: "bg-rose-50 text-rose-600",
};

function StatCard({ icon: Icon, label, value, hint, tone = "wine", loading }) {
  if (loading) {
    return (
      <div className="card-surface p-5">
        <Skeleton className="h-10 w-10 rounded-2xl" />
        <Skeleton className="mt-4 h-8 w-20" />
        <Skeleton className="mt-2 h-3 w-28" />
      </div>
    );
  }
  return (
    <div className="card-surface flex flex-col p-5">
      <span
        className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${TONE_STYLES[tone] || TONE_STYLES.wine}`}
      >
        <Icon className="h-4.5 w-4.5" />
      </span>
      <p className="mt-4 font-display text-3xl font-semibold leading-none text-ink">{value}</p>
      <p className="mt-1.5 text-sm font-bold text-[#4d3b3d]">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ErrorPanel({ message, onRetry }) {
  return (
    <div className="card-surface flex flex-col items-center px-6 py-10 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <RefreshCw className="h-5 w-5" />
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold text-ink">
        We couldn&apos;t load this data
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{message}</p>
      <button type="button" onClick={onRetry} className="btn btn-outline btn-sm mt-5">
        <RefreshCw className="h-3.5 w-3.5" />
        Try again
      </button>
    </div>
  );
}

/* ---------------------------------- Donor --------------------------------- */

function DonorOverview({ user }) {
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [summaryData, recentData] = await Promise.all([
        authedFetch("/api/donation-requests/my-summary"),
        authedFetch("/api/donation-requests/recent?limit=3"),
      ]);
      setSummary(summaryData);
      setRecent(recentData.items || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = summary?.counts || {};
  const firstName = String(user.name || "there").split(" ")[0];
  const profileIncomplete = !user.bloodGroup || !user.district || !user.upazila;

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="Donor dashboard"
        title={`Welcome back, ${firstName}.`}
        description="Your donor snapshot — track your requests, see who needs help nearby, and keep your profile ready for the next match."
        actions={
          <>
            <Link href="/dashboard/my-donation-requests" className="btn btn-outline btn-sm">
              My requests
            </Link>
            <Link
              href="/dashboard/create-donation-request"
              className="btn btn-primary btn-sm"
            >
              <FilePlus2 className="h-4 w-4" />
              Create request
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Total requests"
          value={summary?.total ?? 0}
          hint="Created by you"
          loading={loading && !summary}
        />
        <StatCard
          icon={Timer}
          label="Pending"
          value={counts.pending ?? 0}
          hint="Waiting for a donor"
          tone="amber"
          loading={loading && !summary}
        />
        <StatCard
          icon={HeartHandshake}
          label="In progress"
          value={counts.inprogress ?? 0}
          hint="A donor has stepped up"
          tone="sky"
          loading={loading && !summary}
        />
        <StatCard
          icon={ClipboardList}
          label="Completed"
          value={counts.done ?? 0}
          hint={`${counts.canceled ?? 0} canceled`}
          tone="teal"
          loading={loading && !summary}
        />
      </div>

      {error && <ErrorPanel message={error} onRetry={load} />}

      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">Recent requests</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Your latest three donation requests.
              </p>
            </div>
            <Link href="/dashboard/my-donation-requests" className="btn btn-ghost btn-sm">
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {loading && !summary ? (
              <>
                <CardSkeleton className="!rounded-2xl !p-4" />
                <CardSkeleton className="!rounded-2xl !p-4" />
              </>
            ) : recent.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#e6d6cc] bg-[#fffaf5] px-5 py-10 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                  <Inbox className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold text-ink">
                  No requests yet
                </h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Need blood for yourself or a loved one? Post a request and let nearby donors
                  respond.
                </p>
                <Link
                  href="/dashboard/create-donation-request"
                  className="btn btn-primary btn-sm mt-4"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Create your first request
                </Link>
              </div>
            ) : (
              recent.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[#f0e4dc] bg-[#fffdfb] p-4 transition hover:border-coral/30 hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <BloodBadge group={request.bloodGroup} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">
                        {request.recipientName}
                        <span className="ml-2 font-medium text-muted-foreground">
                          · {request.hospitalName}
                        </span>
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="h-3.5 w-3.5 text-coral" />
                          {formatDate(request.donationDate)} · {formatTime(request.donationTime)}
                        </span>
                        <span>
                          {request.recipientUpazila}, {request.recipientDistrict}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <StatusPill status={request.status} />
                    <Link
                      href={`/donation-requests/${request.id}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#eadfd7] bg-white text-wine transition hover:bg-coral-soft"
                      aria-label={`View request for ${request.recipientName}`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="card-surface overflow-hidden">
            <div className="relative bg-gradient-to-br from-[#4c111c] via-[#6f1d2b] to-[#8a2d3a] p-5 text-[#fff7f1]">
              <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-coral/30 blur-2xl" />
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[#f4c8be]">
                Hemora donor card
              </p>
              <div className="mt-4 flex items-center gap-3.5">
                <Avatar
                  src={user.image}
                  name={user.name}
                  className="h-14 w-14 border-2 border-white/20 text-base"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-semibold">{user.name}</p>
                  <p className="mt-0.5 text-xs text-[#f0d2ca]">{ROLE_LABELS[user.role]}</p>
                </div>
                <span className="ml-auto rounded-2xl bg-white/12 px-3.5 py-2 font-display text-2xl font-bold">
                  {user.bloodGroup || "—"}
                </span>
              </div>
            </div>
            <div className="space-y-2.5 p-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Location</span>
                <span className="font-semibold text-ink">
                  {user.district ? `${user.upazila}, ${user.district}` : "Not set"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Role</span>
                <RolePill role={user.role} />
              </div>
              {profileIncomplete && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                  Complete your blood group and location so patients can find you.
                </div>
              )}
              <Link href="/dashboard/profile" className="btn btn-outline btn-sm mt-2 w-full">
                <UserRound className="h-4 w-4" />
                {profileIncomplete ? "Complete profile" : "View profile"}
              </Link>
            </div>
          </section>

          <section className="card-surface p-5">
            <h3 className="font-display text-xl font-semibold text-ink">Quick actions</h3>
            <div className="mt-4 grid gap-2.5">
              <Link
                href="/search"
                className="flex items-center justify-between rounded-xl border border-[#f0e4dc] bg-[#fffdfb] px-4 py-3 text-sm font-semibold text-[#4d3b3d] transition hover:border-coral/40 hover:bg-coral-soft"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Search className="h-4 w-4 text-coral" />
                  Find donors near you
                </span>
                <ArrowRight className="h-4 w-4 text-wine" />
              </Link>
              <Link
                href="/funding"
                className="flex items-center justify-between rounded-xl border border-[#f0e4dc] bg-[#fffdfb] px-4 py-3 text-sm font-semibold text-[#4d3b3d] transition hover:border-coral/40 hover:bg-coral-soft"
              >
                <span className="inline-flex items-center gap-2.5">
                  <HeartHandshake className="h-4 w-4 text-coral" />
                  Support the Care Fund
                </span>
                <ArrowRight className="h-4 w-4 text-wine" />
              </Link>
              <Link
                href="/donation-requests"
                className="flex items-center justify-between rounded-xl border border-[#f0e4dc] bg-[#fffdfb] px-4 py-3 text-sm font-semibold text-[#4d3b3d] transition hover:border-coral/40 hover:bg-coral-soft"
              >
                <span className="inline-flex items-center gap-2.5">
                  <ClipboardList className="h-4 w-4 text-coral" />
                  Browse open requests
                </span>
                <ArrowRight className="h-4 w-4 text-wine" />
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

/* ---------------------------------- Staff --------------------------------- */

const RANGE_TABS = [
  { key: "daily", label: "Daily", hint: "Last 7 days" },
  { key: "weekly", label: "Weekly", hint: "Last 8 weeks" },
  { key: "monthly", label: "Monthly", hint: "Last 12 months" },
];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[#eadfd7] bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-bold text-ink">{label}</p>
      <p className="mt-1 text-muted-foreground">
        <span className="font-display text-base font-bold text-coral">{payload[0].value}</span>{" "}
        request{payload[0].value === 1 ? "" : "s"}
      </p>
    </div>
  );
}

function StaffOverview({ user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [range, setRange] = useState("daily");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await authedFetch("/api/stats");
      setStats(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isAdmin = user.role === "admin";
  const firstName = String(user.name || "there").split(" ")[0];
  const totals = stats?.totals || {};
  const breakdown = useMemo(() => stats?.statusBreakdown || {}, [stats]);
  const chartData = stats?.charts?.[range] || [];
  const recent = stats?.recentRequests || [];

  const pieData = useMemo(
    () =>
      Object.entries(breakdown)
        .map(([status, count]) => ({
          name: STATUS_META[status]?.label || status,
          status,
          value: count,
          color: STATUS_META[status]?.chart || "#ccc",
        }))
        .filter((entry) => entry.value > 0),
    [breakdown],
  );

  const activeRange = RANGE_TABS.find((tab) => tab.key === range);

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={isAdmin ? "Admin dashboard" : "Volunteer dashboard"}
        title={`Welcome back, ${firstName}.`}
        description={
          isAdmin
            ? "A live view of donor activity, request progress and Care Fund balance across Hemora."
            : "Monitor incoming blood requests, keep statuses up to date, and help donors follow through."
        }
        actions={
          isAdmin ? (
            <>
              <Link href="/dashboard/messages" className="btn btn-outline btn-sm">
                <MessageSquareText className="h-4 w-4" />
                Messages
              </Link>
              <Link href="/dashboard/all-users" className="btn btn-primary btn-sm">
                <Users className="h-4 w-4" />
                Manage users
              </Link>
            </>
          ) : (
            <Link href="/dashboard/all-blood-donation-request" className="btn btn-primary btn-sm">
              <ClipboardList className="h-4 w-4" />
              Manage all requests
            </Link>
          )
        }
      />

      {error && <ErrorPanel message={error} onRetry={load} />}

      {!error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Users}
              label="Registered donors"
              value={totals.totalDonors ?? 0}
              hint={`${totals.totalUsers ?? 0} total accounts`}
              loading={loading && !stats}
            />
            <StatCard
              icon={ClipboardList}
              label="Total requests"
              value={totals.totalRequests ?? 0}
              hint={`${breakdown.pending ?? 0} waiting for a donor`}
              tone="coral"
              loading={loading && !stats}
            />
            <StatCard
              icon={Timer}
              label="In progress"
              value={breakdown.inprogress ?? 0}
              hint={`${breakdown.done ?? 0} completed so far`}
              tone="sky"
              loading={loading && !stats}
            />
            <StatCard
              icon={CircleDollarSign}
              label="Care Fund raised"
              value={formatCurrency(totals.totalFunding ?? 0)}
              hint="From paid contributions"
              tone="teal"
              loading={loading && !stats}
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
            <section className="card-surface p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink">
                    Request activity
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {activeRange?.hint} · new donation requests created
                  </p>
                </div>
                <div className="inline-flex rounded-full bg-[#f6ede6] p-1" role="tablist">
                  {RANGE_TABS.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={range === tab.key}
                      onClick={() => setRange(tab.key)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        range === tab.key
                          ? "bg-wine text-[#fff7f1] shadow"
                          : "text-[#7a686a] hover:text-wine"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 h-[280px] w-full">
                {loading && !stats ? (
                  <Skeleton className="h-full w-full rounded-2xl" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}>
                      <defs>
                        <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#e45b4e" stopOpacity={0.42} />
                          <stop offset="100%" stopColor="#e45b4e" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 6" stroke="#efe3da" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "#8a7779" }}
                        axisLine={false}
                        tickLine={false}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "#8a7779" }}
                        axisLine={false}
                        tickLine={false}
                        width={44}
                      />
                      <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#e9cfc6", strokeWidth: 1 }} />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#6f1d2b"
                        strokeWidth={2.5}
                        fill="url(#activityFill)"
                        activeDot={{ r: 5, fill: "#e45b4e", stroke: "#fff", strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </section>

            <section className="card-surface p-5 sm:p-6">
              <h2 className="font-display text-2xl font-semibold text-ink">Request status</h2>
              <p className="mt-1 text-xs text-muted-foreground">Distribution across all requests</p>

              {loading && !stats ? (
                <Skeleton className="mx-auto mt-6 h-48 w-48 rounded-full" />
              ) : (
                <>
                  <div className="relative mx-auto mt-4 h-[190px] w-full max-w-[230px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData.length ? pieData : [{ name: "No requests", value: 1, color: "#eee1d8" }]}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={pieData.length > 1 ? 3 : 0}
                          stroke="none"
                        >
                          {(pieData.length
                            ? pieData
                            : [{ name: "No requests", value: 1, color: "#eee1d8" }]
                          ).map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        {pieData.length > 0 && (
                          <Tooltip
                            formatter={(value, name) => [`${value} requests`, name]}
                            contentStyle={{
                              borderRadius: 12,
                              border: "1px solid #eadfd7",
                              fontSize: 12,
                            }}
                          />
                        )}
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-display text-3xl font-semibold text-ink">
                        {totals.totalRequests ?? 0}
                      </span>
                      <span className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                        Total
                      </span>
                    </div>
                  </div>

                  <ul className="mt-4 grid grid-cols-2 gap-2.5">
                    {Object.entries(STATUS_META).map(([status, meta]) => (
                      <li
                        key={status}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#faf5ef] px-3 py-2 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 font-semibold text-[#5b494b]">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: meta.chart }}
                          />
                          {meta.label}
                        </span>
                        <span className="font-display text-base font-bold text-ink">
                          {breakdown[status] ?? 0}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>

          <section className="card-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">Latest requests</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  The five most recently created donation requests.
                </p>
              </div>
              <Link href="/dashboard/all-blood-donation-request" className="btn btn-ghost btn-sm">
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading && !stats ? (
              <div className="mt-5 space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : recent.length === 0 ? (
              <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-[#e6d6cc] bg-[#fffaf5] px-5 py-10 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-soft text-coral">
                  <LayoutDashboard className="h-5 w-5" />
                </span>
                <p className="mt-3 font-display text-xl font-semibold text-ink">
                  No requests have been created yet
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  New requests will appear here as soon as donors post them.
                </p>
              </div>
            ) : (
              <div className="pretty-scroll mt-5 overflow-x-auto">
                <table className="data-table min-w-[640px]">
                  <thead>
                    <tr>
                      <th>Recipient</th>
                      <th>Blood group</th>
                      <th>Status</th>
                      <th>Donation date</th>
                      <th>Created</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((request) => (
                      <tr key={request.id}>
                        <td className="font-semibold text-ink">{request.recipientName}</td>
                        <td>
                          <span className="inline-flex h-8 min-w-9 items-center justify-center rounded-lg bg-wine-soft px-2 font-display text-xs font-bold text-wine">
                            {request.bloodGroup}
                          </span>
                        </td>
                        <td>
                          <StatusPill status={request.status} />
                        </td>
                        <td>{formatDate(request.donationDate)}</td>
                        <td className="text-muted-foreground">{formatDate(request.createdAt)}</td>
                        <td className="text-right">
                          <Link
                            href={`/donation-requests/${request.id}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-wine hover:text-coral"
                          >
                            Details
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

/* --------------------------------- Wrapper -------------------------------- */

export default function OverviewClient({ user }) {
  if (user.role === "donor") return <DonorOverview user={user} />;
  return <StaffOverview user={user} />;
}
