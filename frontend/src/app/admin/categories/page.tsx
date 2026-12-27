"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  Edit3,
  FolderTree,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { LanguageTabs } from "@/components/admin/LanguageTabs";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DeleteConfirmModal } from "@/components/admin/DeleteConfirmModal";
import {
  getApiErrorMessage,
  getStatusBadgeVariant,
  slugify,
} from "@/components/admin/AdminFormUtils";
import { useAdminCategories, useCategoryMutations } from "@/hooks/useAdminCms";
import type {
  CategoryPayload,
  CategoryRecord,
  CmsLang,
  ContentStatus,
} from "@/services/adminCmsService";

const ICON_OPTIONS = [
  "Folder",
  "IdCard",
  "FileText",
  "Landmark",
  "GraduationCap",
  "Car",
  "HeartPulse",
  "Briefcase",
  "Home",
  "ShieldCheck",
];

const localizedTextSchema = z.object({
  en: z.string(),
  hi: z.string(),
  gu: z.string(),
  mr: z.string(),
});

const categoryFormSchema = z.object({
  name: localizedTextSchema.refine((v) => v.en.trim().length >= 2, {
    message: "English category name is required (min 2 characters).",
    path: ["en"],
  }),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
  description: localizedTextSchema,
  icon: z.string().trim().min(1),
  displayOrder: z.number().int().min(0),
  status: z.enum(["draft", "published", "archived"]),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

const INPUT_CLASS =
  "w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 py-2 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none";

function mapCategoryValues(cat?: CategoryRecord | null): CategoryFormValues {
  return {
    name: { en: cat?.name?.en ?? "", hi: cat?.name?.hi ?? "", gu: cat?.name?.gu ?? "", mr: cat?.name?.mr ?? "" },
    slug: cat?.slug ?? "",
    description: {
      en: cat?.description?.en ?? "",
      hi: cat?.description?.hi ?? "",
      gu: cat?.description?.gu ?? "",
      mr: cat?.description?.mr ?? "",
    },
    icon: cat?.icon || "Folder",
    displayOrder: cat?.displayOrder ?? 0,
    status: cat?.status ?? "published",
  };
}

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const categoriesQuery = useAdminCategories();
  const mutations = useCategoryMutations();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);
  const [activeLang, setActiveLang] = useState<CmsLang>("en");
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: mapCategoryValues(null),
  });

  const englishName = watch("name.en");
  const watchedName = watch("name");

  useEffect(() => {
    if (!editingCategory && !slugTouched && englishName) {
      setValue("slug", slugify(englishName), { shouldValidate: false });
    }
  }, [englishName, editingCategory, slugTouched, setValue]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setSlugTouched(false);
    setActiveLang("en");
    reset(mapCategoryValues(null));
    setModalOpen(true);
  };

  const openEditModal = (cat: CategoryRecord) => {
    setEditingCategory(cat);
    setSlugTouched(true);
    setActiveLang("en");
    reset(mapCategoryValues(cat));
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryFormValues) => {
    const payload: CategoryPayload = {
      name: values.name,
      slug: values.slug.trim(),
      description: values.description,
      icon: values.icon.trim() || "Folder",
      displayOrder: values.displayOrder,
      status: values.status as ContentStatus,
    };

    try {
      if (editingCategory) {
        await mutations.update.mutateAsync({ id: editingCategory.id, payload });
        showToast("Category updated successfully.", "success");
      } else {
        await mutations.create.mutateAsync(payload);
        showToast("Category created successfully.", "success");
      }
      setModalOpen(false);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to save category."), "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await mutations.remove.mutateAsync(deleteTarget.id);
      showToast("Category deleted successfully.", "success");
      setDeleteTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Cannot delete category."), "error");
      setDeleteTarget(null);
    }
  };

  const categories = categoriesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Manage Categories"
        description="Organize multilingual categories, display order, icons, and linked content counts."
        badge={<Badge variant="default">{categories.length} categories</Badge>}
        actions={
          <Button size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        }
      />

      {categoriesQuery.isError && (
        <Card className="border-red-200 bg-red-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>
                {getApiErrorMessage(categoriesQuery.error, "Failed to load categories.")}
              </span>
            </div>
            <Button size="sm" variant="outline" onClick={() => categoriesQuery.refetch()}>
              Retry
            </Button>
          </div>
        </Card>
      )}

      {categoriesQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx} className="h-40 animate-pulse p-5">
              <div className="h-4 w-24 rounded bg-[#F8F5F6]" />
            </Card>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <Card className="p-10 text-center">
          <FolderTree className="mx-auto h-8 w-8 text-[#766B71]" />
          <p className="mt-3 text-sm font-medium text-[#292329]">
            No categories created yet
          </p>
          <p className="mt-1 text-xs text-[#766B71]">
            Create your first category to start organizing services and schemes.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const serviceCount = cat.serviceCount ?? 0;
            const schemeCount = cat.schemeCount ?? 0;
            const isInUse = serviceCount > 0 || schemeCount > 0;

            return (
              <Card key={cat.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="default">{cat.icon || "Folder"}</Badge>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="neutral">Order #{cat.displayOrder}</Badge>
                      <Badge variant={getStatusBadgeVariant(cat.status)}>
                        {cat.status}
                      </Badge>
                    </div>
                  </div>

                  <h2 className="mt-3 font-heading text-base font-semibold text-[#292329]">
                    {cat.name.en}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#766B71]">/{cat.slug}</p>
                  {cat.description.en && (
                    <p className="mt-2 line-clamp-2 text-xs text-[#766B71]">
                      {cat.description.en}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-[#766B71]">
                    <span className="rounded-md bg-[#F8F5F6] px-2 py-0.5">
                      {serviceCount} service{serviceCount === 1 ? "" : "s"}
                    </span>
                    <span className="rounded-md bg-[#F8F5F6] px-2 py-0.5">
                      {schemeCount} scheme{schemeCount === 1 ? "" : "s"}
                    </span>
                    <span className="rounded-md bg-[#F8F5F6] px-2 py-0.5">
                      HI: {cat.name.hi ? "Yes" : "Missing"} · GU:{" "}
                      {cat.name.gu ? "Yes" : "Missing"} · MR:{" "}
                      {cat.name.mr ? "Yes" : "Missing"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#EADFE3] pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(cat)}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isInUse}
                    title={
                      isInUse
                        ? "Reassign linked services and schemes before deleting"
                        : "Delete category"
                    }
                    onClick={() => setDeleteTarget(cat)}
                    className="text-red-600 hover:bg-red-50 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <Card className="max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EADFE3] pb-3">
              <h2 className="font-heading text-lg font-semibold text-[#292329]">
                {editingCategory ? "Edit Category" : "Create Category"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#766B71] hover:bg-[#F8F5F6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#766B71]">
                  Multilingual Labels
                </span>
                <LanguageTabs
                  activeLang={activeLang}
                  onChange={setActiveLang}
                  completion={{
                    en: Boolean(watchedName?.en?.trim()),
                    hi: Boolean(watchedName?.hi?.trim()),
                    gu: Boolean(watchedName?.gu?.trim()),
                    mr: Boolean(watchedName?.mr?.trim()),
                  }}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Category Name ({activeLang.toUpperCase()}) *
                </label>
                <input
                  key={`cat-name-${activeLang}`}
                  type="text"
                  className={INPUT_CLASS}
                  placeholder={`Enter name in ${activeLang.toUpperCase()}`}
                  {...register(`name.${activeLang}`)}
                />
                {errors.name?.en && (
                  <p className="mt-1 text-xs text-red-600">{errors.name.en.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Description ({activeLang.toUpperCase()})
                </label>
                <textarea
                  key={`cat-desc-${activeLang}`}
                  rows={2}
                  className={INPUT_CLASS}
                  placeholder={`Category description in ${activeLang.toUpperCase()}`}
                  {...register(`description.${activeLang}`)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292329]">
                    Slug *
                  </label>
                  <input
                    type="text"
                    className={INPUT_CLASS}
                    {...register("slug", { onChange: () => setSlugTouched(true) })}
                  />
                  {errors.slug && (
                    <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292329]">
                    Icon
                  </label>
                  <select className={INPUT_CLASS} {...register("icon")}>
                    {ICON_OPTIONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292329]">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    className={INPUT_CLASS}
                    {...register("displayOrder", { valueAsNumber: true })}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#292329]">
                    Status
                  </label>
                  <select className={INPUT_CLASS} {...register("status")}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#EADFE3] pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting
                    ? "Saving..."
                    : editingCategory
                    ? "Save Changes"
                    : "Create Category"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.name.en}"? Only categories with 0 linked services and schemes can be deleted.`
            : ""
        }
        isDeleting={mutations.remove.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
