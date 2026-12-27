"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import {
  getApiErrorMessage,
  getStatusBadgeVariant,
} from "@/components/admin/AdminFormUtils";
import { useAdminGuides, useGuideMutations } from "@/hooks/useAdminCms";
import type { ContentStatus, ServiceGuideRecord } from "@/services/adminCmsService";

export default function AdminGuidesPage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [languageFilter, setLanguageFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ServiceGuideRecord | null>(null);

  const guidesQuery = useAdminGuides({
    page,
    limit: 10,
    q: query.trim() || undefined,
    status: statusFilter || undefined,
    language: languageFilter || undefined,
  });

  const mutations = useGuideMutations();
  const items = guidesQuery.data?.items ?? [];
  const pagination = guidesQuery.data?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  };

  const handleStatusChange = async (
    guide: ServiceGuideRecord,
    nextStatus: ContentStatus
  ) => {
    try {
      await mutations.update.mutateAsync({
        id: guide.id,
        payload: { status: nextStatus },
      });
      showToast(`Guide marked as ${nextStatus}.`, "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update guide status."), "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await mutations.remove.mutateAsync(deleteTarget.id);
      showToast("Service guide deleted successfully.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete service guide."), "error");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Service Guides"
        description="Manage step-by-step multilingual guides, common mistakes, and FAQs linked to services."
        badge={<Badge variant="default">{pagination.total} total</Badge>}
        actions={
          <Link href="/admin/guides/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Create Guide
            </Button>
          </Link>
        }
      />

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search guides by title or slug..."
              className="w-full rounded-lg border border-[#EADFE3] bg-white py-2 pr-3 pl-9 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none"
            />
          </div>

          <select
            value={languageFilter}
            onChange={(e) => {
              setLanguageFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
          >
            <option value="">All Language Scopes</option>
            <option value="all">All (EN, HI, GU)</option>
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="gu">Gujarati</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </Card>

      {guidesQuery.isError && (
        <Card className="border-red-200 bg-red-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>
                {getApiErrorMessage(guidesQuery.error, "Failed to load service guides.")}
              </span>
            </div>
            <Button size="sm" variant="outline" onClick={() => guidesQuery.refetch()}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EADFE3] bg-[#F8F5F6] text-xs font-semibold text-[#766B71]">
              <tr>
                <th className="px-4 py-3">Guide Title</th>
                <th className="px-4 py-3">Linked Service</th>
                <th className="px-4 py-3">Translations & FAQs</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EADFE3]">
              {guidesQuery.isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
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
                    No service guides found.
                  </td>
                </tr>
              ) : (
                items.map((guide) => {
                  const serviceTitle =
                    guide.service && typeof guide.service === "object"
                      ? guide.service.title?.en || guide.service.slug
                      : "Assigned Service";
                  const hasHi = Boolean(guide.title.hi?.trim());
                  const hasGu = Boolean(guide.title.gu?.trim());
                  const hasMr = Boolean(guide.title.mr?.trim());

                  return (
                    <tr key={guide.id} className="hover:bg-[#F8F5F6]/50">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-[#292329]">
                          {guide.title.en}
                        </div>
                        <div className="mt-0.5 text-xs text-[#766B71]">
                          /{guide.slug}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#292329]">
                        {serviceTitle}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <Badge variant="success">EN</Badge>
                          <Badge variant={hasHi ? "success" : "warning"}>HI</Badge>
                          <Badge variant={hasGu ? "success" : "warning"}>GU</Badge>
                          <Badge variant={hasMr ? "success" : "warning"}>MR</Badge>
                          <span className="ml-1 text-xs text-[#766B71]">
                            {guide.faqs?.length ?? 0} FAQ
                            {(guide.faqs?.length ?? 0) === 1 ? "" : "s"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={getStatusBadgeVariant(guide.status)}>
                          {guide.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <select
                            aria-label={`Change status for ${guide.title.en}`}
                            value={guide.status}
                            onChange={(e) =>
                              handleStatusChange(guide, e.target.value as ContentStatus)
                            }
                            className="rounded-md border border-[#EADFE3] bg-white px-2 py-1 text-xs text-[#292329] focus:border-[#643143] focus:outline-none"
                          >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                          </select>

                          <Link
                            href={`/admin/guides/${guide.id}/edit`}
                            className="rounded-lg p-1.5 text-[#643143] hover:bg-[#F8F5F6]"
                            title="Edit guide"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(guide)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Delete guide"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#EADFE3] px-4 py-3 text-xs text-[#766B71]">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service Guide"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title.en}"?`
            : ""
        }
        isDeleting={mutations.remove.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
