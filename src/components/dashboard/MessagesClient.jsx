"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, MessageSquareText, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import Avatar from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Pagination from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { authedFetch } from "@/lib/client-api";
import { formatDateTime } from "@/lib/utils";

const PAGE_SIZE = 6;

export default function MessagesClient() {
  const [messages, setMessages] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await authedFetch(
        `/api/contact?page=${page}&limit=${PAGE_SIZE}`,
      );
      setMessages(data.items || []);
      setMeta({ total: data.total || 0, page: data.page || 1, totalPages: data.totalPages || 1 });
    } catch (err) {
      setError(err.message || "Could not load contact messages.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await authedFetch(`/api/contact/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Message deleted.");
      setDeleteTarget(null);
      if (messages.length === 1 && page > 1) {
        setPage((value) => value - 1);
      } else {
        setRefreshKey((value) => value + 1);
      }
    } catch (err) {
      toast.error(err.message || "Could not delete the message.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="Admin · Inbox"
        title="Contact messages"
        description="Questions, partnership requests and feedback submitted through the Hemora contact form. Messages are only visible to administrators."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#f0e4dc] bg-[#fffdfb] px-4 py-3 text-xs text-[#7a686a]">
        <span className="inline-flex items-center gap-2 font-bold text-wine">
          <Mail className="h-4 w-4 text-coral" />
          {meta.total} {meta.total === 1 ? "message" : "messages"} in the inbox
        </span>
        <span className="hidden sm:inline">·</span>
        <span>Reply directly to the sender&apos;s email address.</span>
      </div>

      {error ? (
        <div className="card-surface flex flex-col items-center px-6 py-10 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <RefreshCw className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold text-ink">
            We couldn&apos;t load messages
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
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card-surface space-y-3 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
      ) : messages.length === 0 ? (
        <div className="card-surface flex flex-col items-center px-6 py-14 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-soft text-coral">
            <MessageSquareText className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold text-ink">Inbox zero</h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            No one has sent a message through the contact form yet. New messages will appear here
            automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((message) => (
            <article key={message.id} className="card-surface p-5 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={message.name} className="h-11 w-11 text-sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{message.name}</p>
                    <a
                      href={`mailto:${message.email}`}
                      className="block truncate text-xs text-coral hover:underline"
                    >
                      {message.email}
                    </a>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2.5 sm:justify-end">
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(message.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(message)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-white text-rose-600 transition hover:bg-rose-50"
                    aria-label={`Delete message from ${message.name}`}
                    title="Delete message"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <span className="inline-flex rounded-full bg-[#f6ede6] px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-wine">
                  {message.subject || "General enquiry"}
                </span>
                {message.phone && (
                  <span className="ml-2 text-xs text-muted-foreground">Phone: {message.phone}</span>
                )}
              </div>

              <p className="mt-3 whitespace-pre-line rounded-2xl border border-[#f2e7df] bg-[#fffaf5] px-4 py-3.5 text-sm leading-relaxed text-[#4d3b3d]">
                {message.message}
              </p>

              <div className="mt-3.5">
                <a href={`mailto:${message.email}`} className="btn btn-soft btn-sm">
                  <Mail className="h-3.5 w-3.5" />
                  Reply by email
                </a>
              </div>
            </article>
          ))}

          <div className="card-surface px-4 pb-4 pt-1">
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
          </div>
        </div>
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
            <DialogTitle>Delete this message?</DialogTitle>
            <DialogDescription>
              The message from <strong className="text-ink">{deleteTarget?.name}</strong> (
              {deleteTarget?.email}) will be permanently removed from the inbox.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Keep message
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete message"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
