"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FilePlus2, Inbox, RefreshCw } from "lucide-react";
import RequestCard from "@/components/public/RequestCard";
import { CardSkeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/ui/pagination";
import { apiFetch } from "@/lib/api";

const PAGE_SIZE = 9;

export default function PublicRequestsClient() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(
        `/api/donation-requests/public?page=${page}&limit=${PAGE_SIZE}`,
      );
      setItems(data.items || []);
      setMeta({ total: data.total || 0, page: data.page || 1, totalPages: data.totalPages || 1 });
    } catch (err) {
      setError(err.message || "Could not load donation requests.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-coral" />
            Live requests
          </span>
          <h2 className="section-title mt-3 text-3xl sm:text-4xl">
            {meta.total > 0
              ? `${meta.total} pending request${meta.total === 1 ? "" : "s"} right now`
              : "Pending donation requests"}
          </h2>
        </div>
        <Link href="/register" className="btn btn-primary btn-sm shrink-0">
          <FilePlus2 className="h-4 w-4" />
          Post a request
        </Link>
      </div>

      {error ? (
        <div className="card-surface mt-8 flex flex-col items-center px-6 py-12 text-center">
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
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-[1.6rem] border border-dashed border-[#e6d6cc] bg-[#fffdfb] px-6 py-16 text-center">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-soft text-teal">
            <Inbox className="h-7 w-7" />
          </span>
          <h3 className="mt-5 font-display text-3xl font-semibold text-ink">
            No pending requests right now
          </h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            Every open request has found a donor or been completed — that&apos;s wonderful news.
            Join the network so you&apos;re ready when the next request arrives.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link href="/register" className="btn btn-primary btn-sm">
              Join as a donor
            </Link>
            <Link href="/search" className="btn btn-outline btn-sm">
              Find donors
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
          <div className="card-surface mt-6 px-4 pb-4 pt-1">
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
