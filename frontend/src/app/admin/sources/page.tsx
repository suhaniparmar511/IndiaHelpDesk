"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import {
  getApiErrorMessage,
  getVerificationBadgeVariant,
  INDIAN_STATES,
} from "@/components/admin/AdminFormUtils";
import { useAdminSources, useSourceMutations } from "@/hooks/useAdminCms";
import type {
  OfficialSourcePayload,
  OfficialSourceRecord,
  VerificationStatus,
} from "@/services/adminCmsService";

const sourceFormSchema = z.object({
  title: z.string().trim().min(2, "Source title is required"),
  url: z
    .string()
    .trim()
    .regex(/^https?:\/\/.+/, "Enter a valid http(s) official URL"),
  domain: z.string().trim(),
  governmentLevel: z.enum(["central", "state", "local"]),
  sourceType: z.enum([
    "officialPortal",
    "departmentWebsite",
    "applicationPortal",
    "informationPortal",
    "central_portal",
    "state_portal",
    "gazette",
    "ministry",
    "other",
  ]),
  state: z.string().trim().min(2, "State is required"),
  department: z.string().trim(),
  status: z.enum(["active", "inactive"]),
  notes: z.string().trim(),
});

type SourceFormValues = z.infer<typeof sourceFormSchema>;

const INPUT_CLASS =
  "w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 py-2 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none";

function mapSourceValues(src?: OfficialSourceRecord | null): SourceFormValues {
  return {
    title: src?.title ?? "",
    url: src?.url ?? "",
    domain: src?.domain ?? "",
    governmentLevel: src?.governmentLevel ?? "central",
    sourceType: src?.sourceType ?? "officialPortal",
    state: src?.state ?? "All India",
    department: src?.department ?? "",
    status: src?.status ?? "active",
    notes: src?.notes ?? "",
  };
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminSourcesPage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<OfficialSourceRecord | null>(null);
  const [verifyTarget, setVerifyTarget] = useState<OfficialSourceRecord | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<VerificationStatus>("verified");
  const [verifyNotes, setVerifyNotes] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<OfficialSourceRecord | null>(null);

  const sourcesQuery = useAdminSources({
    page,
    limit: 15,
    q: query.trim() || undefined,
    verificationStatus: verificationFilter || undefined,
    sourceType: typeFilter || undefined,
    governmentLevel: levelFilter || undefined,
    state: stateFilter || undefined,
  });

  const mutations = useSourceMutations();
  const items = sourcesQuery.data?.items ?? [];
  const pagination = sourcesQuery.data?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SourceFormValues>({
    resolver: zodResolver(sourceFormSchema),
    defaultValues: mapSourceValues(null),
  });

  const openCreateModal = () => {
    setEditingSource(null);
    reset(mapSourceValues(null));
    setFormOpen(true);
  };

  const openEditModal = (src: OfficialSourceRecord) => {
    setEditingSource(src);
    reset(mapSourceValues(src));
    setFormOpen(true);
  };

  const openVerifyModal = (src: OfficialSourceRecord) => {
    setVerifyTarget(src);
    setVerifyStatus(src.verificationStatus);
    setVerifyNotes(src.notes ?? "");
  };

  const onSubmitForm = async (values: SourceFormValues) => {
    const payload: OfficialSourcePayload = {
      title: values.title.trim(),
      url: values.url.trim(),
      domain: values.domain.trim() || undefined,
      governmentLevel: values.governmentLevel,
      sourceType: values.sourceType,
      state: values.state.trim(),
      department: values.department.trim() || undefined,
      status: values.status,
      notes: values.notes.trim(),
    };

    try {
      if (editingSource) {
        await mutations.update.mutateAsync({ id: editingSource._id, payload });
        showToast("Official source updated.", "success");
      } else {
        await mutations.create.mutateAsync(payload);
        showToast(
          "Official source added as unverified. Review and verify manually.",
          "success"
        );
      }
      setFormOpen(false);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to save official source."), "error");
    }
  };

  const handleSaveVerification = async () => {
    if (!verifyTarget) return;
    try {
      await mutations.updateVerification.mutateAsync({
        id: verifyTarget._id,
        verificationStatus: verifyStatus,
        notes: verifyNotes.trim() || undefined,
      });
      showToast(`Source marked as ${verifyStatus}.`, "success");
      setVerifyTarget(null);
    } catch (err) {
      showToast(
        getApiErrorMessage(err, "Failed to update verification status."),
        "error"
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await mutations.remove.mutateAsync(deleteTarget._id);
      showToast("Official source deleted.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to delete official source."), "error");
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Official Sources Verification"
        description="Register official government URLs and manually verify their authenticity. New URLs always start unverified."
        badge={<Badge variant="default">{pagination.total} sources</Badge>}
        actions={
          <Button size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add Official Source
          </Button>
        }
      />

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, URL, domain, dept..."
              className="w-full rounded-lg border border-[#EADFE3] bg-white py-2 pr-3 pl-9 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
          >
            <option value="">All Levels</option>
            <option value="central">Central Government</option>
            <option value="state">State Government</option>
            <option value="local">Local</option>
          </select>

          <select
            value={verificationFilter}
            onChange={(e) => {
              setVerificationFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
          >
            <option value="">All Verification States</option>
            <option value="unverified">Unverified</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="needs_review">Needs Review</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
          >
            <option value="">All Source Types</option>
            <option value="officialPortal">Official Portal</option>
            <option value="applicationPortal">Application Portal</option>
            <option value="departmentWebsite">Department Website</option>
            <option value="informationPortal">Information Portal</option>
            <option value="central_portal">Central Portal</option>
            <option value="state_portal">State Portal</option>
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
        </div>
      </Card>

      {sourcesQuery.isError && (
        <Card className="border-red-200 bg-red-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>
                {getApiErrorMessage(sourcesQuery.error, "Failed to load official sources.")}
              </span>
            </div>
            <Button size="sm" variant="outline" onClick={() => sourcesQuery.refetch()}>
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
                <th className="px-4 py-3">Source & Domain</th>
                <th className="px-4 py-3">Level, State & Dept</th>
                <th className="px-4 py-3">Linked</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Last Checked / Verified</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EADFE3]">
              {sourcesQuery.isLoading ? (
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
                    No official sources found.
                  </td>
                </tr>
              ) : (
                items.map((src) => (
                  <tr key={src._id} className="hover:bg-[#F8F5F6]/50">
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-[#292329]">{src.title}</div>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#643143] hover:underline"
                      >
                        {src.domain || src.url}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#292329]">
                      <div className="capitalize">
                        {src.governmentLevel || "central"} · {src.state}
                      </div>
                      <div className="mt-0.5 max-w-[220px] truncate text-[#766B71]">
                        {src.department || src.sourceType}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#766B71]">
                      <div>{src.relatedServices?.length ?? 0} services</div>
                      <div>{src.relatedSchemes?.length ?? 0} schemes</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={getVerificationBadgeVariant(src.verificationStatus)}
                      >
                        {src.verificationStatus.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#766B71]">
                      <div>Checked: {formatShortDate(src.lastCheckedAt)}</div>
                      <div>Verified: {formatShortDate(src.lastVerifiedAt)}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openVerifyModal(src)}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Review
                        </Button>
                        <button
                          type="button"
                          onClick={() => openEditModal(src)}
                          className="rounded-lg p-1.5 text-[#643143] hover:bg-[#F8F5F6] cursor-pointer"
                          title="Edit source"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(src)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete source"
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

      {/* Add / Edit Source Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <Card className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto p-5 shadow-xl sm:p-6">
            <div className="flex items-center justify-between border-b border-[#EADFE3] pb-3">
              <h2 className="font-heading text-lg font-semibold text-[#292329]">
                {editingSource ? "Edit Official Source" : "Add Official Source"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1 text-[#766B71] hover:bg-[#F8F5F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmitForm)} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Source Title *
                </label>
                <input
                  type="text"
                  className={INPUT_CLASS}
                  placeholder="e.g. Digital Gujarat Portal"
                  {...register("title")}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Official URL *
                </label>
                <input
                  type="url"
                  className={INPUT_CLASS}
                  placeholder="https://www.digitalgujarat.gov.in"
                  {...register("url")}
                />
                {errors.url && (
                  <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292329]">
                    Government Level
                  </label>
                  <select className={INPUT_CLASS} {...register("governmentLevel")}>
                    <option value="central">Central</option>
                    <option value="state">State</option>
                    <option value="local">Local</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292329]">
                    Source Type
                  </label>
                  <select className={INPUT_CLASS} {...register("sourceType")}>
                    <option value="officialPortal">Official Portal</option>
                    <option value="applicationPortal">Application Portal</option>
                    <option value="departmentWebsite">Department Website</option>
                    <option value="informationPortal">Information Portal</option>
                    <option value="central_portal">Central Portal</option>
                    <option value="state_portal">State Portal</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292329]">
                    State
                  </label>
                  <select className={INPUT_CLASS} {...register("state")}>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292329]">
                    Department
                  </label>
                  <input
                    type="text"
                    className={INPUT_CLASS}
                    placeholder="e.g. Revenue Department"
                    {...register("department")}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Verification Notes
                </label>
                <textarea
                  rows={2}
                  className={INPUT_CLASS}
                  placeholder="Optional audit remarks"
                  {...register("notes")}
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#EADFE3] pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting
                    ? "Saving..."
                    : editingSource
                    ? "Save Changes"
                    : "Add Source"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Manual Verification Modal */}
      {verifyTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <Card className="w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EADFE3] pb-3">
              <h2 className="font-heading text-lg font-semibold text-[#292329]">
                Review Official Source
              </h2>
              <button
                type="button"
                onClick={() => setVerifyTarget(null)}
                className="rounded-lg p-1 text-[#766B71] hover:bg-[#F8F5F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-lg border border-[#EADFE3] bg-[#F8F5F6] p-3 text-xs">
                <div className="font-semibold text-[#292329]">{verifyTarget.title}</div>
                <a
                  href={verifyTarget.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-[#643143] hover:underline break-all"
                >
                  {verifyTarget.url}
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Verification Status
                </label>
                <select
                  className={INPUT_CLASS}
                  value={verifyStatus}
                  onChange={(e) =>
                    setVerifyStatus(e.target.value as VerificationStatus)
                  }
                >
                  <option value="unverified">Unverified</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="needs_review">Needs Review</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Reviewer Notes
                </label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={verifyNotes}
                  onChange={(e) => setVerifyNotes(e.target.value)}
                  placeholder="Record verification check details..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#EADFE3] pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setVerifyTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  disabled={mutations.updateVerification.isPending}
                  onClick={handleSaveVerification}
                >
                  {mutations.updateVerification.isPending
                    ? "Updating..."
                    : "Save Verification"}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Official Source"
        description={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.title}"?`
            : ""
        }
        isDeleting={mutations.remove.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
