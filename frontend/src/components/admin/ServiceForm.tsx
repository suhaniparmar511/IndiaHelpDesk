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
import { useAdminCategories, useServiceMutations } from "@/hooks/useAdminCms";
import type {
  CmsLang,
  ContentStatus,
  ServicePayload,
  ServiceRecord,
  VerificationStatus,
} from "@/services/adminCmsService";

const localizedTextSchema = z.object({
  en: z.string(),
  hi: z.string(),
  gu: z.string(),
});

const serviceFormSchema = z
  .object({
    title: localizedTextSchema.refine((v) => v.en.trim().length >= 2, {
      message: "English service title is required (min 2 characters).",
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
    serviceType: z.enum(["central", "state", "both"]),
    eligibility: localizedTextSchema,
    requiredDocumentsText: localizedTextSchema,
    applicationStepsText: localizedTextSchema,
    fees: localizedTextSchema,
    processingTime: localizedTextSchema,
    officialApplicationUrl: z
      .string()
      .trim()
      .refine((v) => !v || /^https?:\/\/.+/.test(v), "Enter a valid http(s) URL"),
    officialWebsite: z
      .string()
      .trim()
      .refine((v) => !v || /^https?:\/\/.+/.test(v), "Enter a valid http(s) URL"),
    tagsText: z.string(),
    featured: z.boolean(),
    status: z.enum(["draft", "published", "archived"]),
  })
  .superRefine((data, ctx) => {
    if (data.status === "published") {
      if (!data.title.hi.trim() || !data.shortDescription.hi.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Hindi title and short description are required before publishing.",
          path: ["title", "hi"],
        });
      }
      if (!data.title.gu.trim() || !data.shortDescription.gu.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Gujarati title and short description are required before publishing.",
          path: ["title", "gu"],
        });
      }
    }
  });

type ServiceFormValues = z.infer<typeof serviceFormSchema>;

interface ServiceFormProps {
  mode: "create" | "edit";
  initialData?: ServiceRecord;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 py-2.5 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none";

function mapInitialValues(record?: ServiceRecord): ServiceFormValues {
  const categoryId =
    record?.category && typeof record.category === "object"
      ? record.category.id
      : typeof record?.category === "string"
      ? record.category
      : "";

  return {
    title: record?.title ?? { en: "", hi: "", gu: "" },
    slug: record?.slug ?? "",
    shortDescription: record?.shortDescription ?? { en: "", hi: "", gu: "" },
    description: record?.description ?? { en: "", hi: "", gu: "" },
    category: categoryId,
    department: record?.department ?? "",
    state: record?.state ?? "All India",
    serviceType: record?.serviceType ?? "central",
    eligibility: record?.eligibility ?? { en: "", hi: "", gu: "" },
    requiredDocumentsText: {
      en: arrayToLines(record?.requiredDocuments?.en),
      hi: arrayToLines(record?.requiredDocuments?.hi),
      gu: arrayToLines(record?.requiredDocuments?.gu),
    },
    applicationStepsText: {
      en: arrayToLines(record?.applicationSteps?.en),
      hi: arrayToLines(record?.applicationSteps?.hi),
      gu: arrayToLines(record?.applicationSteps?.gu),
    },
    fees: record?.fees ?? { en: "", hi: "", gu: "" },
    processingTime: record?.processingTime ?? { en: "", hi: "", gu: "" },
    officialApplicationUrl: record?.officialApplicationUrl ?? "",
    officialWebsite: record?.officialWebsite ?? "",
    tagsText: arrayToComma(record?.tags),
    featured: Boolean(record?.featured),
    status: record?.status ?? "draft",
  };
}

export function ServiceForm({ mode, initialData }: ServiceFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeLang, setActiveLang] = useState<CmsLang>("en");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(
    initialData?.verificationStatus ?? "unverified"
  );

  const categoriesQuery = useAdminCategories();
  const mutations = useServiceMutations();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: mapInitialValues(initialData),
  });

  useEffect(() => {
    if (initialData) {
      reset(mapInitialValues(initialData));
      setVerificationStatus(initialData.verificationStatus);
    }
  }, [initialData, reset]);

  const englishTitle = watch("title.en");
  const watchedTitle = watch("title");
  const watchedShort = watch("shortDescription");
  const currentStatus = watch("status");

  useEffect(() => {
    if (mode === "create" && !slugTouched && englishTitle) {
      setValue("slug", slugify(englishTitle), { shouldValidate: false });
    }
  }, [englishTitle, mode, slugTouched, setValue]);

  const langCompletion: Record<CmsLang, boolean> = {
    en: Boolean(watchedTitle?.en?.trim() && watchedShort?.en?.trim()),
    hi: Boolean(watchedTitle?.hi?.trim() && watchedShort?.hi?.trim()),
    gu: Boolean(watchedTitle?.gu?.trim() && watchedShort?.gu?.trim()),
  };

  const onSubmit = async (values: ServiceFormValues) => {
    const payload: ServicePayload = {
      title: values.title,
      slug: values.slug.trim(),
      shortDescription: values.shortDescription,
      description: values.description,
      category: values.category,
      department: values.department.trim(),
      state: values.state.trim(),
      serviceType: values.serviceType,
      eligibility: values.eligibility,
      requiredDocuments: {
        en: linesToArray(values.requiredDocumentsText.en),
        hi: linesToArray(values.requiredDocumentsText.hi),
        gu: linesToArray(values.requiredDocumentsText.gu),
      },
      applicationSteps: {
        en: linesToArray(values.applicationStepsText.en),
        hi: linesToArray(values.applicationStepsText.hi),
        gu: linesToArray(values.applicationStepsText.gu),
      },
      fees: values.fees,
      processingTime: values.processingTime,
      officialApplicationUrl: values.officialApplicationUrl.trim(),
      officialWebsite: values.officialWebsite.trim(),
      tags: commaToArray(values.tagsText),
      featured: values.featured,
      status: values.status as ContentStatus,
    };

    try {
      if (mode === "create") {
        await mutations.create.mutateAsync(payload);
        showToast("Service created successfully.", "success");
      } else if (initialData) {
        await mutations.update.mutateAsync({ id: initialData.id, payload });
        if (verificationStatus !== initialData.verificationStatus) {
          await mutations.updateVerification.mutateAsync({
            id: initialData.id,
            verificationStatus,
          });
        }
        showToast("Service updated successfully.", "success");
      }
      router.push("/admin/services");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to save service."), "error");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/services"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#643143] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Services
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[#292329]">
            {mode === "create" ? "Add New Service" : "Edit Service"}
          </h1>
          <p className="mt-1 text-xs text-[#766B71]">
            Manage multilingual guidance, eligibility, documents, and official portal links.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/admin/services">
            <Button variant="outline" size="sm" type="button">
              Cancel
            </Button>
          </Link>
          <Button type="submit" size="sm" disabled={isSubmitting}>
            <Save className="h-4 w-4" />
            {isSubmitting
              ? "Saving..."
              : mode === "create"
              ? "Create Service"
              : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Language Tabs */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Multilingual Content ({activeLang.toUpperCase()})
            </h2>
            <p className="text-xs text-[#766B71]">
              {currentStatus === "published"
                ? "Publishing requires English, Hindi, and Gujarati titles & short descriptions."
                : "Fill English first; complete Hindi and Gujarati before publishing."}
            </p>
          </div>
          <LanguageTabs
            activeLang={activeLang}
            onChange={setActiveLang}
            completion={langCompletion}
          />
        </div>

        {(errors.title?.en ||
          errors.title?.hi ||
          errors.title?.gu ||
          errors.shortDescription?.en) && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {errors.title?.en?.message ||
              errors.shortDescription?.en?.message ||
              errors.title?.hi?.message ||
              errors.title?.gu?.message}
          </div>
        )}

        <div className="mt-5 grid gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Service Title ({activeLang.toUpperCase()}) *
            </label>
            <input
              key={`title-${activeLang}`}
              type="text"
              className={INPUT_CLASS}
              placeholder={`Enter service title in ${activeLang.toUpperCase()}`}
              {...register(`title.${activeLang}`)}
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
              placeholder={`Detailed service overview in ${activeLang.toUpperCase()}`}
              {...register(`description.${activeLang}`)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Eligibility Criteria ({activeLang.toUpperCase()})
              </label>
              <textarea
                key={`elig-${activeLang}`}
                rows={3}
                className={INPUT_CLASS}
                placeholder="Who can apply and key eligibility conditions"
                {...register(`eligibility.${activeLang}`)}
              />
            </div>

            <div className="grid gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Fees ({activeLang.toUpperCase()})
                </label>
                <input
                  key={`fees-${activeLang}`}
                  type="text"
                  className={INPUT_CLASS}
                  placeholder="e.g. Official portal fee or Free"
                  {...register(`fees.${activeLang}`)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                  Processing Time ({activeLang.toUpperCase()})
                </label>
                <input
                  key={`proc-${activeLang}`}
                  type="text"
                  className={INPUT_CLASS}
                  placeholder="e.g. 7-15 working days"
                  {...register(`processingTime.${activeLang}`)}
                />
              </div>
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
                placeholder={"Aadhaar Card\nProof of Residence\nPassport Size Photograph"}
                {...register(`requiredDocumentsText.${activeLang}`)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Application Steps ({activeLang.toUpperCase()}) — one step per line
              </label>
              <textarea
                key={`steps-${activeLang}`}
                rows={4}
                className={INPUT_CLASS}
                placeholder={"Visit the official portal\nRegister or sign in\nUpload documents and submit"}
                {...register(`applicationStepsText.${activeLang}`)}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Classification, Official Links & Publishing */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-heading text-sm font-semibold text-[#292329]">
            Classification & Metadata
          </h2>
          <div className="mt-4 grid gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                URL Slug *
              </label>
              <input
                type="text"
                className={INPUT_CLASS}
                placeholder="e.g. gujarat-income-certificate"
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
                  Service Type *
                </label>
                <select className={INPUT_CLASS} {...register("serviceType")}>
                  <option value="central">Central</option>
                  <option value="state">State</option>
                  <option value="both">Both (Central & State)</option>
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
                  placeholder="e.g. Revenue Department"
                  {...register("department")}
                />
                {errors.department && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.department.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                className={INPUT_CLASS}
                placeholder="certificate, income, gujarat"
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
              <span>Feature this service on homepage</span>
            </label>
          </div>
        </Card>
      </div>
    </form>
  );
}
