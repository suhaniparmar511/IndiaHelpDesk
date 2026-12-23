"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Save } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { Badge } from "@/components/common/Badge";
import { useToast } from "@/contexts/ToastContext";
import { LanguageTabs } from "@/components/admin/LanguageTabs";
import {
  arrayToComma,
  arrayToLines,
  commaToArray,
  getApiErrorMessage,
  INDIAN_STATES,
  linesToArray,
  slugify,
} from "@/components/admin/AdminFormUtils";
import { useAdminCategories, useSchemeMutations } from "@/hooks/useAdminCms";
import type {
  CmsLang,
  ContentStatus,
  SchemePayload,
  SchemeRecord,
  VerificationStatus,
} from "@/services/adminCmsService";

const localizedTextSchema = z.object({
  en: z.string(),
  hi: z.string(),
  gu: z.string(),
  mr: z.string(),
});

const schemeFormSchema = z
  .object({
    name: localizedTextSchema.refine((v) => v.en.trim().length >= 2, {
      message: "English scheme name is required (min 2 characters).",
      path: ["en"],
    }),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required")
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
    shortDescription: localizedTextSchema.refine((v) => v.en.trim().length >= 5, {
      message: "English short description is required.",
      path: ["en"],
    }),
    description: localizedTextSchema,
    category: z.string().min(1, "Please select a category"),
    department: z.string().trim().min(2, "Department is required"),
    state: z.string().trim().min(2, "State is required"),
    schemeType: z.enum(["central", "state", "both"]),
    benefits: localizedTextSchema,
    eligibility: localizedTextSchema,
    requiredDocumentsText: localizedTextSchema,
    applicationProcessText: localizedTextSchema,
    officialApplicationUrl: z
      .string()
      .trim()
      .refine((v) => !v || /^https?:\/\/.+/.test(v), "Enter a valid http(s) URL"),
    officialWebsite: z
      .string()
      .trim()
      .refine((v) => !v || /^https?:\/\/.+/.test(v), "Enter a valid http(s) URL"),
    launchDate: z.string(),
    lastDate: z.string(),
    tagsText: z.string(),
    featured: z.boolean(),
    status: z.enum(["draft", "published", "archived"]),
  })
  .superRefine((data, ctx) => {
    if (data.status === "published") {
      if (!data.name.hi.trim() || !data.shortDescription.hi.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Hindi name and short description are required before publishing.",
          path: ["name", "hi"],
        });
      }
      if (!data.name.gu.trim() || !data.shortDescription.gu.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Gujarati name and short description are required before publishing.",
          path: ["name", "gu"],
        });
      }
    }
  });

type SchemeFormValues = z.infer<typeof schemeFormSchema>;

interface SchemeFormProps {
  mode: "create" | "edit";
  initialData?: SchemeRecord;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 py-2.5 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none";

function toDateInputValue(iso?: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function mapInitialValues(record?: SchemeRecord): SchemeFormValues {
  const categoryId =
    record?.category && typeof record.category === "object"
      ? record.category.id
      : typeof record?.category === "string"
      ? record.category
      : "";

  return {
    name: { en: record?.name?.en ?? "", hi: record?.name?.hi ?? "", gu: record?.name?.gu ?? "", mr: record?.name?.mr ?? "" },
    slug: record?.slug ?? "",
    shortDescription: {
      en: record?.shortDescription?.en ?? "",
      hi: record?.shortDescription?.hi ?? "",
      gu: record?.shortDescription?.gu ?? "",
      mr: record?.shortDescription?.mr ?? "",
    },
    description: {
      en: record?.description?.en ?? "",
      hi: record?.description?.hi ?? "",
      gu: record?.description?.gu ?? "",
      mr: record?.description?.mr ?? "",
    },
    category: categoryId,
    department: record?.department ?? "",
    state: record?.state ?? "All India",
    schemeType: record?.schemeType ?? "central",
    benefits: {
      en: record?.benefits?.en ?? "",
      hi: record?.benefits?.hi ?? "",
      gu: record?.benefits?.gu ?? "",
      mr: record?.benefits?.mr ?? "",
    },
    eligibility: {
      en: record?.eligibility?.en ?? "",
      hi: record?.eligibility?.hi ?? "",
      gu: record?.eligibility?.gu ?? "",
      mr: record?.eligibility?.mr ?? "",
    },
    requiredDocumentsText: {
      en: arrayToLines(record?.requiredDocuments?.en),
      hi: arrayToLines(record?.requiredDocuments?.hi),
      gu: arrayToLines(record?.requiredDocuments?.gu),
      mr: arrayToLines(record?.requiredDocuments?.mr),
    },
    applicationProcessText: {
      en: arrayToLines(record?.applicationProcess?.en),
      hi: arrayToLines(record?.applicationProcess?.hi),
      gu: arrayToLines(record?.applicationProcess?.gu),
      mr: arrayToLines(record?.applicationProcess?.mr),
    },
    officialApplicationUrl: record?.officialApplicationUrl ?? "",
    officialWebsite: record?.officialWebsite ?? "",
    launchDate: toDateInputValue(record?.launchDate),
    lastDate: toDateInputValue(record?.lastDate),
    tagsText: arrayToComma(record?.tags),
    featured: Boolean(record?.featured),
    status: record?.status ?? "draft",
  };
}

export function SchemeForm({ mode, initialData }: SchemeFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeLang, setActiveLang] = useState<CmsLang>("en");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(
    initialData?.verificationStatus ?? "unverified"
  );

  const categoriesQuery = useAdminCategories();
  const mutations = useSchemeMutations();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SchemeFormValues>({
    resolver: zodResolver(schemeFormSchema),
    defaultValues: mapInitialValues(initialData),
  });

  useEffect(() => {
    if (initialData) {
      reset(mapInitialValues(initialData));
      setVerificationStatus(initialData.verificationStatus);
    }
  }, [initialData, reset]);

  const englishName = watch("name.en");
  const watchedName = watch("name");
  const watchedShort = watch("shortDescription");
  const currentStatus = watch("status");

  useEffect(() => {
    if (mode === "create" && !slugTouched && englishName) {
      setValue("slug", slugify(englishName), { shouldValidate: false });
    }
  }, [englishName, mode, slugTouched, setValue]);

  const langCompletion: Record<CmsLang, boolean> = {
    en: Boolean(watchedName?.en?.trim() && watchedShort?.en?.trim()),
    hi: Boolean(watchedName?.hi?.trim() && watchedShort?.hi?.trim()),
    gu: Boolean(watchedName?.gu?.trim() && watchedShort?.gu?.trim()),
    mr: Boolean(watchedName?.mr?.trim() && watchedShort?.mr?.trim()),
  };

  const onSubmit = async (values: SchemeFormValues) => {
    const payload: SchemePayload = {
      name: values.name,
      slug: values.slug.trim(),
      shortDescription: values.shortDescription,
      description: values.description,
      category: values.category,
      department: values.department.trim(),
      state: values.state.trim(),
      schemeType: values.schemeType,
      benefits: values.benefits,
      eligibility: values.eligibility,
      requiredDocuments: {
        en: linesToArray(values.requiredDocumentsText.en),
        hi: linesToArray(values.requiredDocumentsText.hi),
        gu: linesToArray(values.requiredDocumentsText.gu),
        mr: linesToArray(values.requiredDocumentsText.mr),
      },
      applicationProcess: {
        en: linesToArray(values.applicationProcessText.en),
        hi: linesToArray(values.applicationProcessText.hi),
        gu: linesToArray(values.applicationProcessText.gu),
        mr: linesToArray(values.applicationProcessText.mr),
      },
      officialApplicationUrl: values.officialApplicationUrl.trim(),
      officialWebsite: values.officialWebsite.trim(),
      launchDate: values.launchDate || null,
      lastDate: values.lastDate || null,
      tags: commaToArray(values.tagsText),
      featured: values.featured,
      status: values.status as ContentStatus,
    };

    try {
      if (mode === "create") {
        await mutations.create.mutateAsync(payload);
        showToast("Scheme created successfully.", "success");
      } else if (initialData) {
        await mutations.update.mutateAsync({ id: initialData.id, payload });
        if (verificationStatus !== initialData.verificationStatus) {
          await mutations.updateVerification.mutateAsync({
            id: initialData.id,
            verificationStatus,
          });
        }
        showToast("Scheme updated successfully.", "success");
      }
      router.push("/admin/schemes");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to save scheme."), "error");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/schemes"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#643143] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Schemes
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[#292329]">
            {mode === "create" ? "Add Government Scheme" : "Edit Government Scheme"}
          </h1>
          <p className="mt-1 text-xs text-[#766B71]">
            Configure multilingual benefits, eligibility, documents, and official dates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/admin/schemes">
            <Button variant="outline" size="sm" type="button">
              Cancel
            </Button>
          </Link>
          <Button type="submit" size="sm" disabled={isSubmitting}>
            <Save className="h-4 w-4" />
            {isSubmitting
              ? "Saving..."
              : mode === "create"
              ? "Create Scheme"
              : "Save Changes"}
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Multilingual Content ({activeLang.toUpperCase()})
            </h2>
            <p className="text-xs text-[#766B71]">
              {currentStatus === "published"
                ? "Publishing requires English, Hindi, and Gujarati names & short descriptions."
                : "Fill English first; complete Hindi and Gujarati before publishing."}
            </p>
          </div>
          <LanguageTabs
            activeLang={activeLang}
            onChange={setActiveLang}
            completion={langCompletion}
          />
        </div>

        {(errors.name?.en ||
          errors.name?.hi ||
          errors.name?.gu ||
          errors.shortDescription?.en) && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {errors.name?.en?.message ||
              errors.shortDescription?.en?.message ||
              errors.name?.hi?.message ||
              errors.name?.gu?.message}
          </div>
        )}

        <div className="mt-5 grid gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Scheme Name ({activeLang.toUpperCase()}) *
            </label>
            <input
              key={`name-${activeLang}`}
              type="text"
              className={INPUT_CLASS}
              placeholder={`Enter scheme name in ${activeLang.toUpperCase()}`}
              {...register(`name.${activeLang}`)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Short Description ({activeLang.toUpperCase()}) *
            </label>
            <textarea
              key={`short-${activeLang}`}
              rows={2}
              className={INPUT_CLASS}
              placeholder={`Concise summary in ${activeLang.toUpperCase()}`}
              {...register(`shortDescription.${activeLang}`)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Full Description ({activeLang.toUpperCase()})
            </label>
            <textarea
              key={`desc-${activeLang}`}
              rows={4}
              className={INPUT_CLASS}
              placeholder={`Detailed scheme overview in ${activeLang.toUpperCase()}`}
              {...register(`description.${activeLang}`)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Scheme Benefits ({activeLang.toUpperCase()})
              </label>
              <textarea
                key={`benefits-${activeLang}`}
                rows={3}
                className={INPUT_CLASS}
                placeholder="Financial aid, subsidy, scholarship, or welfare benefits"
                {...register(`benefits.${activeLang}`)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Eligibility Criteria ({activeLang.toUpperCase()})
              </label>
              <textarea
                key={`elig-${activeLang}`}
                rows={3}
                className={INPUT_CLASS}
                placeholder="Who can apply and income/age/category conditions"
                {...register(`eligibility.${activeLang}`)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Required Documents ({activeLang.toUpperCase()}) — one per line
              </label>
              <textarea
                key={`docs-${activeLang}`}
                rows={4}
                className={INPUT_CLASS}
                placeholder={"Aadhaar Card\nIncome Certificate\nBank Passbook"}
                {...register(`requiredDocumentsText.${activeLang}`)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Application Process ({activeLang.toUpperCase()}) — one step per line
              </label>
              <textarea
                key={`proc-${activeLang}`}
                rows={4}
                className={INPUT_CLASS}
                placeholder={"Visit official portal\nComplete registration\nSubmit application"}
                {...register(`applicationProcessText.${activeLang}`)}
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-heading text-sm font-semibold text-[#292329]">
            Classification & Dates
          </h2>
          <div className="mt-4 grid gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                URL Slug *
              </label>
              <input
                type="text"
                className={INPUT_CLASS}
                placeholder="e.g. mukhyamantri-yuva-swavalamban-yojana"
                {...register("slug", {
                  onChange: () => setSlugTouched(true),
                })}
              />
              {errors.slug && (
                <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Category *
                </label>
                <select className={INPUT_CLASS} {...register("category")}>
                  <option value="">Select category</option>
                  {(categoriesQuery.data ?? []).map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name.en}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Scheme Type *
                </label>
                <select className={INPUT_CLASS} {...register("schemeType")}>
                  <option value="central">Central</option>
                  <option value="state">State</option>
                  <option value="both">Both</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  State *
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
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Department *
                </label>
                <input
                  type="text"
                  className={INPUT_CLASS}
                  placeholder="e.g. Education Department"
                  {...register("department")}
                />
                {errors.department && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.department.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Launch Date (if applicable)
                </label>
                <input
                  type="date"
                  className={INPUT_CLASS}
                  {...register("launchDate")}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Last Date (if applicable)
                </label>
                <input type="date" className={INPUT_CLASS} {...register("lastDate")} />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                className={INPUT_CLASS}
                placeholder="scholarship, students, gujarat"
                {...register("tagsText")}
              />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-heading text-sm font-semibold text-[#292329]">
            Official Links & Publishing
          </h2>
          <div className="mt-4 grid gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Official Application URL
              </label>
              <input
                type="url"
                className={INPUT_CLASS}
                placeholder="https://..."
                {...register("officialApplicationUrl")}
              />
              {errors.officialApplicationUrl && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.officialApplicationUrl.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Official Website
              </label>
              <input
                type="url"
                className={INPUT_CLASS}
                placeholder="https://..."
                {...register("officialWebsite")}
              />
              {errors.officialWebsite && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.officialWebsite.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Publication Status
                </label>
                <select className={INPUT_CLASS} {...register("status")}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Verification Status
                </label>
                {mode === "create" ? (
                  <div className="flex h-[42px] items-center">
                    <Badge variant="neutral">unverified (review after creation)</Badge>
                  </div>
                ) : (
                  <select
                    className={INPUT_CLASS}
                    value={verificationStatus}
                    onChange={(e) =>
                      setVerificationStatus(e.target.value as VerificationStatus)
                    }
                  >
                    <option value="unverified">Unverified</option>
                    <option value="pending">Pending</option>
                    <option value="verified">Verified</option>
                    <option value="needs_review">Needs Review</option>
                  </select>
                )}
              </div>
            </div>

            <label className="mt-1 flex items-center gap-2.5 text-sm text-[#292329] cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-[#EADFE3] text-[#643143] focus:ring-[#643143]"
                {...register("featured")}
              />
              <span>Feature this scheme on homepage</span>
            </label>
          </div>
        </Card>
      </div>
    </form>
  );
}
