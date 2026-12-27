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
  getVerificationBadgeVariant,
  INDIAN_STATES,
} from "@/components/admin/AdminFormUtils";
import {
  useAdminCategories,
  useAdminSchemes,
  useSchemeMutations,
} from "@/hooks/useAdminCms";
import type { ContentStatus, SchemeRecord } from "@/services/adminCmsService";

export default function AdminSchemesPage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<SchemeRecord | null>(null);

  const categoriesQuery = useAdminCategories();
  const schemesQuery = useAdminSchemes({
    page,
    limit: 10,
    q: query.trim() || undefined,
    category: categoryFilter || undefined,
    state: stateFilter || undefined,
    status: statusFilter || undefined,
    verificationStatus: verificationFilter || undefined,
  });

  const mutations = useSchemeMutations();
  const items = schemesQuery.data?.items ?? [];
  const pagination = schemesQuery.data?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  };

  const handleStatusChange = async (scheme: SchemeRecord, nextStatus: ContentStatus) => {
    if (
      nextStatus === "published" &&
      (!scheme.name.hi.trim() ||
        !scheme.name.gu.trim() ||
        !scheme.shortDescription.hi.trim() ||
        !scheme.shortDescription.gu.trim())
    ) {
      showToast(
        "Complete Hindi and Gujarati name & short description before publishing.",
        "error"
      );
      return;
    }

    try {
      await mutations.updateStatus.mutateAsync({
        id: scheme.id,
        status: nextStatus,
      });
      showToast(`Scheme marked as ${nextStatus}.`, "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update scheme status."), "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await mutations.remove.mutateAsync(deleteTarget.id);
      showToast("Scheme deleted successfully.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete scheme."), "error");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manage Government Schemes"
        description="Add, edit, publish, archive, or remove Central and State welfare schemes."
        badge={<Badge variant="default">{pagination.total} total</Badge>}
        actions={
          <Link href="/admin/schemes/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Add New Scheme
            </Button>
          </Link>
        }
      />

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search schemes (EN/HI/GU)..."
              className="w-full rounded-lg border border-[#EADFE3] bg-white py-2 pr-3 pl-9 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
          >
            <option value="">All Categories</option>
            {(categoriesQuery.data ?? []).map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name.en}
              </option>
            ))}
          </select>

          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
          >
            <option value="">All States</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-[#EADFE3] bg-white px-2.5 py-2 text-xs text-[#292329] focus:border-[#643143] focus:outline-none"
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={verificationFilter}
              onChange={(e) => {
                setVerificationFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-[#EADFE3] bg-white px-2.5 py-2 text-xs text-[#292329] focus:border-[#643143] focus:outline-none"
            >
              <option value="">Verification</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="unverified">Unverified</option>
              <option value="needs_review">Needs Review</option>
            </select>
          </div>
        </div>
      </Card>

      {schemesQuery.isError && (
        <Card className="border-red-200 bg-red-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {getApiErrorMessage(schemesQuery.error, "Failed to load schemes.")}
              </span>
            </div>
            <Button size="sm" variant="outline" onClick={() => schemesQuery.refetch()}>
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
                <th className="px-4 py-3">Scheme</th>
                <th className="px-4 py-3">Category & State</th>
                <th className="px-4 py-3">Languages</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EADFE3]">
              {schemesQuery.isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-4 py-4">
                      <div className="h-5 w-full animate-pulse rounded bg-[#F8F5F6]" />
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-sm text-[#766B71]"
                  >
                    No government schemes found matching your filters.
                  </td>
                </tr>
              ) : (
                items.map((scheme) => {
                  const catName =
                    scheme.category && typeof scheme.category === "object"
                      ? scheme.category.name.en
                      : "Uncategorized";
                  const hasHi = Boolean(scheme.name.hi?.trim());
                  const hasGu = Boolean(scheme.name.gu?.trim());
                  const hasMr = Boolean(scheme.name.mr?.trim());

                  return (
                    <tr key={scheme.id} className="hover:bg-[#F8F5F6]/50">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-[#292329]">
                          {scheme.name.en}
                        </div>
                        <div className="mt-0.5 text-xs text-[#766B71]">
                          /{scheme.slug} · {scheme.schemeType}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#292329]">
                        <div>{catName}</div>
                        <div className="mt-0.5 text-[#766B71]">{scheme.state}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="success">EN</Badge>
                          <Badge variant={hasHi ? "success" : "warning"}>HI</Badge>
                          <Badge variant={hasGu ? "success" : "warning"}>GU</Badge>
                          <Badge variant={hasMr ? "success" : "warning"}>MR</Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={getVerificationBadgeVariant(
                            scheme.verificationStatus
                          )}
                        >
                          {scheme.verificationStatus.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={getStatusBadgeVariant(scheme.status)}>
                          {scheme.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <select
                            aria-label={`Change status for ${scheme.name.en}`}
                            value={scheme.status}
                            onChange={(e) =>
                              handleStatusChange(scheme, e.target.value as ContentStatus)
                            }
                            className="rounded-md border border-[#EADFE3] bg-white px-2 py-1 text-xs text-[#292329] focus:border-[#643143] focus:outline-none"
                          >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                          </select>

                          <Link
                            href={`/admin/schemes/${scheme.id}/edit`}
                            className="rounded-lg p-1.5 text-[#643143] hover:bg-[#F8F5F6]"
                            title="Edit scheme"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(scheme)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Delete scheme"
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
              Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
              total)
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
        title="Delete Government Scheme"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name.en}"? This action cannot be undone.`
            : ""
        }
        isDeleting={mutations.remove.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
