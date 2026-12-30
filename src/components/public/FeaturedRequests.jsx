"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Inbox } from "lucide-react";
import RequestCard from "@/components/public/RequestCard";
import { CardSkeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

export default function FeaturedRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/api/donation-requests/public?limit=3")
      .then((data) => {
        if (active) setRequests(data.items || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="requests" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-coral" />
            Urgent — open requests
          </span>
          <h2 className="section-title mt-4 text-4xl sm:text-[2.75rem]">
            A few minutes of your time could be someone&apos;s whole tomorrow.
          </h2>
        </div>
        <Link href="/donation-requests" className="btn btn-outline shrink-0">
          View all requests
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <div className="mt-10 rounded-2xl border border-[#f0dfd6] bg-[#fffdfb] p-8 text-center text-sm text-muted-foreground">
          We couldn&apos;t load live requests right now. Please refresh or{" "}
          <Link href="/donation-requests" className="link-underline">
            browse all requests
          </Link>
          .
        </div>
      ) : requests.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-[1.6rem] border border-dashed border-[#e6d6cc] bg-[#fffdfb] px-6 py-14 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-soft text-teal">
            <Inbox className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
            No open requests right now
          </h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            That&apos;s good news for patients across Bangladesh. Join the donor network so
            you&apos;re ready the moment someone needs you.
          </p>
          <Link href="/register" className="btn btn-primary mt-6">
            Join as a donor
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </div>
      )}
    </section>
  );
}
