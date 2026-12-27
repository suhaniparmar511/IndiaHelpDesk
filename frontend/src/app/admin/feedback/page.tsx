"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  MessageSquare,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import { getApiErrorMessage } from "@/components/admin/AdminFormUtils";
import { useToast } from "@/contexts/ToastContext";
import { apiClient } from "@/lib/apiClient";

type FeedbackStatus = "open" | "in_review" | "resolved";

interface FeedbackItem {
  _id: string;
  name?: string;
  email?: string;
  subject?: string;
  message: string;
  type?: string;
  status: FeedbackStatus;
  createdAt?: string;
}

function getFeedbackBadgeVariant(
  status: string
): "success" | "warning" | "default" | "neutral" {
  switch (status) {
    case "resolved":
      return "success";
    case "in_review":
      return "warning";
    case "open":
      return "default";
    default:
      return "neutral";
  }
}

export default function AdminFeedbackPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<FeedbackItem | null>(null);

  const feedbackQuery = useQuery({
    queryKey: ["admin", "feedback", statusFilter],
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean;
        data: FeedbackItem[];
      }>("/feedback", {
        params: statusFilter ? { status: statusFilter } : undefined,
      });
      return res.data.data ?? [];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: FeedbackStatus;
    }) => {
      await apiClient.patch(`/feedback/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "feedback"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      showToast("Feedback status updated.", "success");
    },
    onError: (err) => {
      showToast(
        getApiErrorMessage(err, "Failed to update feedback status."),
        "error"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/feedback/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "feedback"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      showToast("Feedback entry deleted.", "success");
      setDeleteTarget(null);
    },
    onError: (err) => {
      showToast(
        getApiErrorMessage(err, "Failed to delete feedback entry."),
        "error"
      );
    },
  });

  const items = (feedbackQuery.data ?? []).filter((fb) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      fb.subject?.toLowerCase().includes(q) ||
      fb.message?.toLowerCase().includes(q) ||
      fb.name?.toLowerCase().includes(q) ||
      fb.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="User Feedback Management"
        description="Review citizen correction reports, contact messages, and broken official link alerts from MongoDB Atlas."
        badge={
          <Badge variant="default">
            <MessageSquare className="h-3 w-3" />
            {feedbackQuery.data?.length ?? 0} total
          </Badge>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => feedbackQuery.refetch()}
            disabled={feedbackQuery.isFetching}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${feedbackQuery.isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        }
      />

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by subject, message, name, or email..."
              className="h-10 w-full rounded-lg border border-[#EADFE3] bg-white pr-3 pl-9 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-[#EADFE3] bg-white px-3 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_review">In Review</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </Card>

      {feedbackQuery.isError && (
        <Card className="border-red-200 bg-red-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#C64747]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {getApiErrorMessage(
                  feedbackQuery.error,
                  "Failed to load feedback entries."
                )}
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => feedbackQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-[#EADFE3] bg-[#F8F5F6] text-xs font-semibold text-[#766B71]">
              <tr>
                <th className="px-4 py-3.5">Citizen</th>
                <th className="px-4 py-3.5">Subject & Message</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EADFE3]">
              {feedbackQuery.isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={5} className="px-4 py-4">
                      <div className="h-5 w-full animate-pulse rounded bg-[#F8F5F6]" />
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-12 text-center text-sm text-[#766B71]"
                  >
                    No feedback entries match your filters.
                  </td>
                </tr>
              ) : (
                items.map((fb) => (
                  <tr key={fb._id} className="hover:bg-[#F8F5F6]/50">
                    <td className="px-4 py-3.5 align-top">
                      <div className="font-medium text-[#292329]">
                        {fb.name || "Anonymous"}
                      </div>
                      {fb.email && (
                        <div className="mt-0.5 text-xs text-[#766B71]">
                          {fb.email}
                        </div>
                      )}
                    </td>
                    <td className="max-w-md px-4 py-3.5 align-top">
                      <div className="font-medium text-[#292329]">
                        {fb.subject || "Feedback"}
                      </div>
                      <p className="mt-0.5 line-clamp-2 whitespace-pre-line text-xs text-[#766B71]">
                        {fb.message}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top text-xs text-[#766B71]">
                      {fb.createdAt
                        ? new Date(fb.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <Badge variant={getFeedbackBadgeVariant(fb.status)}>
                        {fb.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex items-center justify-end gap-1.5">
                        <select
                          aria-label={`Change status for ${fb.subject || "feedback"}`}
                          value={fb.status}
                          onChange={(e) =>
                            updateStatusMutation.mutate({
                              id: fb._id,
                              status: e.target.value as FeedbackStatus,
                            })
                          }
                          className="rounded-lg border border-[#EADFE3] bg-white px-2.5 py-1 text-xs text-[#292329] focus:border-[#643143] focus:outline-none"
                        >
                          <option value="open">Open</option>
                          <option value="in_review">In Review</option>
                          <option value="resolved">Resolved</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(fb)}
                          className="rounded-lg p-1.5 text-[#C64747] hover:bg-red-50 cursor-pointer"
                          title="Delete feedback"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Feedback Entry"
        description={
          deleteTarget
            ? `Permanently delete feedback "${deleteTarget.subject || "entry"}" from ${deleteTarget.name || "user"}?`
            : ""
        }
        isDeleting={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget._id);
        }}
      />
    </div>
  );
}
