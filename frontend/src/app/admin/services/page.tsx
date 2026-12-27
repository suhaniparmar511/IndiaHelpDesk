"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Edit3,
  Plus,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Upload,
  X,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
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
  useAdminServices,
  useServiceMutations,
} from "@/hooks/useAdminCms";
import {
  adminCmsService,
  type ContentStatus,
  type ServiceRecord,
} from "@/services/adminCmsService";

export default function AdminServicesPage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ServiceRecord | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkJson, setBulkJson] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResult, setBulkResult] = useState<Awaited<
    ReturnType<typeof adminCmsService.bulkImportServices>
  > | null>(null);
  const queryClient = useQueryClient();

  const categoriesQuery = useAdminCategories();
  const servicesQuery = useAdminServices({
    page,
    limit: 10,
    q: query.trim() || undefined,
    category: categoryFilter || undefined,
    state: stateFilter || undefined,
    status: statusFilter || undefined,
    verificationStatus: verificationFilter || undefined,
  });

  const mutations = useServiceMutations();

  const items = servicesQuery.data?.items ?? [];
  const pagination = servicesQuery.data?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  };

  const handleStatusChange = async (service: ServiceRecord, nextStatus: ContentStatus) => {
    if (
      nextStatus === "published" &&
      (!service.title.hi.trim() ||
        !service.title.gu.trim() ||
        !service.shortDescription.hi.trim() ||
        !service.shortDescription.gu.trim())
    ) {
      showToast(
        "Complete Hindi and Gujarati title & short description before publishing.",
        "error"
      );
      return;
    }

    try {
      await mutations.updateStatus.mutateAsync({
        id: service.id,
        status: nextStatus,
      });
      showToast(`Service marked as ${nextStatus}.`, "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update status."), "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await mutations.remove.mutateAsync(deleteTarget.id);
      showToast("Service deleted successfully.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete service."), "error");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manage Services"
        description="Search, filter, publish, archive, edit, or delete government service guides."
        badge={<Badge variant="default">{pagination.total} total</Badge>}
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setBulkResult(null);
                setBulkOpen(true);
              }}
            >
              <Upload className="h-4 w-4" />
              Bulk Import
            </Button>
            <Link href="/admin/services/new">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add New Service
              </Button>
            </Link>
          </>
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
              placeholder="Search services (EN/HI/GU)..."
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

      {/* Error State */}
      {servicesQuery.isError && (
        <Card className="border-red-200 bg-red-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {getApiErrorMessage(servicesQuery.error, "Failed to load services.")}
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => servicesQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EADFE3] bg-[#F8F5F6] text-xs font-semibold text-[#766B71]">
              <tr>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Category & State</th>
                <th className="px-4 py-3">Languages</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EADFE3]">
              {servicesQuery.isLoading ? (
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
                    No services found matching your filters.
                  </td>
                </tr>
              ) : (
                items.map((service) => {
                  const catName =
                    service.category && typeof service.category === "object"
                      ? service.category.name.en
                      : "Uncategorized";
                  const hasHi = Boolean(service.title.hi?.trim());
                  const hasGu = Boolean(service.title.gu?.trim());
                  const hasMr = Boolean(service.title.mr?.trim());

                  return (
                    <tr key={service.id} className="hover:bg-[#F8F5F6]/50">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-[#292329]">
                          {service.title.en}
                        </div>
                        <div className="mt-0.5 text-xs text-[#766B71]">
                          /{service.slug}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#292329]">
                        <div>{catName}</div>
                        <div className="mt-0.5 text-[#766B71]">{service.state}</div>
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
                            service.verificationStatus
                          )}
                        >
                          {service.verificationStatus.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={getStatusBadgeVariant(service.status)}>
                          {service.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <select
                            aria-label={`Change status for ${service.title.en}`}
                            value={service.status}
                            onChange={(e) =>
                              handleStatusChange(
                                service,
                                e.target.value as ContentStatus
                              )
                            }
                            className="rounded-md border border-[#EADFE3] bg-white px-2 py-1 text-xs text-[#292329] focus:border-[#643143] focus:outline-none"
                          >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                          </select>

                          <Link
                            href={`/admin/services/${service.id}/edit`}
                            className="rounded-lg p-1.5 text-[#643143] hover:bg-[#F8F5F6]"
                            title="Edit service"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(service)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Delete service"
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

        {/* Pagination */}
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
        title="Delete Service"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title.en}"? This action cannot be undone.`
            : ""
        }
        isDeleting={mutations.remove.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {bulkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#292329]/50 p-3 backdrop-blur-xs sm:p-4">
          <div className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EADFE3] bg-white p-5 shadow-xl sm:p-6">
            <div className="flex items-center justify-between border-b border-[#EADFE3] pb-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#292329]">
                  Bulk Import Services (JSON)
                </h2>
                <p className="text-xs text-[#766B71]">
                  Validates slugs, categories, and URLs. Imported records are always saved as Draft &amp; Unverified.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                aria-label="Close bulk import modal"
                className="rounded-lg p-1.5 text-[#766B71] hover:bg-[#F8F5F6] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <textarea
                rows={8}
                value={bulkJson}
                onChange={(e) => setBulkJson(e.target.value)}
                placeholder={`[\n  {\n    "title": { "en": "Example Service" },\n    "slug": "example-service",\n    "categorySlug": "aadhaar-identity",\n    "governmentLevel": "central",\n    "state": "All India",\n    "officialApplicationUrl": "https://myaadhaar.uidai.gov.in/"\n  }\n]`}
                className="w-full rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3 font-mono text-xs text-[#292329] focus:border-[#643143] focus:bg-white focus:outline-none"
              />

              {bulkResult && (
                <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3 text-xs">
                  <p className="font-semibold text-[#292329]">
                    {bulkResult.dryRun ? "Validation Preview" : "Import Complete"}: Total{" "}
                    {bulkResult.totalRows} |{" "}
                    {bulkResult.dryRun
                      ? `Valid ${bulkResult.validCount ?? 0}`
                      : `Created ${bulkResult.createdCount ?? 0}`}{" "}
                    | Errors {bulkResult.errorCount}
                  </p>
                  {bulkResult.errors.length > 0 && (
                    <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto text-red-700">
                      {bulkResult.errors.map((err, idx) => (
                        <li key={idx}>
                          Row {err.row} ({err.slug || "no-slug"}): {err.error}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={bulkLoading || !bulkJson.trim()}
                  onClick={async () => {
                    try {
                      const parsed = JSON.parse(bulkJson);
                      const itemsArr = Array.isArray(parsed) ? parsed : parsed.items;
                      setBulkLoading(true);
                      const res = await adminCmsService.bulkImportServices({
                        items: itemsArr,
                        dryRun: true,
                      });
                      setBulkResult(res);
                    } catch (err) {
                      showToast(
                        getApiErrorMessage(err, "Invalid JSON payload"),
                        "error"
                      );
                    } finally {
                      setBulkLoading(false);
                    }
                  }}
                >
                  Validate Preview
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={bulkLoading || !bulkJson.trim()}
                  onClick={async () => {
                    try {
                      const parsed = JSON.parse(bulkJson);
                      const itemsArr = Array.isArray(parsed) ? parsed : parsed.items;
                      setBulkLoading(true);
                      const res = await adminCmsService.bulkImportServices({
                        items: itemsArr,
                        dryRun: false,
                      });
                      setBulkResult(res);
                      await queryClient.invalidateQueries({ queryKey: ["admin"] });
                      showToast(
                        `Imported ${res.createdCount ?? 0} draft service(s).`,
                        "success"
                      );
                    } catch (err) {
                      showToast(
                        getApiErrorMessage(err, "Bulk import failed"),
                        "error"
                      );
                    } finally {
                      setBulkLoading(false);
                    }
                  }}
                >
                  Import as Drafts
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
