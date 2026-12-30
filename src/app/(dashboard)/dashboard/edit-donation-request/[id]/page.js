"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, RefreshCw, ShieldAlert } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import RequestForm from "@/components/requests/RequestForm";
import { Skeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/client-api";
import { useSession } from "@/lib/auth-client";

export default function EditDonationRequestPage() {
  const params = useParams();
  const id = params?.id;
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const [request, setRequest] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const data = await authedFetch(`/api/donation-requests/${id}`);
      setRequest(data.request);
    } catch (err) {
      setError(err.message || "Could not load this donation request.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!user?.email) return;
    authedFetch("/api/users/me")
      .then((data) => setProfile(data.user))
      .catch(() => {});
  }, [user?.email]);

  const backHref = profile?.role === "donor" ? "/dashboard/my-donation-requests" : "/dashboard/all-blood-donation-request";

  if (loading || isPending) {
    return (
      <div className="dashboard-page">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-12 w-2/3" />
        <div className="grid gap-5 xl:grid-cols-[1.12fr_0.88fr]">
          <Skeleton className="h-[480px] rounded-[1.5rem]" />
          <Skeleton className="h-[460px] rounded-[1.5rem]" />
        </div>
      </div>
    );
  }

  if (error || !request || !profile) {
    return (
      <div className="card-surface mx-auto max-w-lg p-8 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
          Request could not be opened
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "We couldn't load this request. It may have been removed."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={load} className="btn btn-outline btn-sm">
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
          <Link href={backHref} className="btn btn-primary btn-sm">
            Back to requests
          </Link>
        </div>
      </div>
    );
  }

  const isOwner =
    String(request.requesterEmail).toLowerCase() === String(profile.email).toLowerCase();
  if (!isOwner && profile.role !== "admin") {
    return (
      <div className="card-surface mx-auto max-w-lg p-8 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
          You can&apos;t edit this request
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only the requester or an administrator can make changes to this donation request.
        </p>
        <Link href={backHref} className="btn btn-primary btn-sm mt-6">
          Back to requests
        </Link>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="Edit request"
        title="Update donation request"
        description="Adjust the details below. Saved changes take effect immediately for everyone viewing this request."
        actions={
          <Link href={backHref} className="btn btn-outline btn-sm">
            <ArrowLeft className="h-4 w-4" />
            Back to requests
          </Link>
        }
      />
      <RequestForm
        mode="edit"
        requestId={request.id}
        initialData={request}
        user={profile || user}
      />
    </div>
  );
}
