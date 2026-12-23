"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { LanguageTabs } from "@/components/admin/LanguageTabs";
import {
  arrayToLines,
  getApiErrorMessage,
  linesToArray,
  slugify,
} from "@/components/admin/AdminFormUtils";
import { useAdminServices, useGuideMutations } from "@/hooks/useAdminCms";
import type {
  CmsLang,
  ContentStatus,
  ServiceGuidePayload,
  ServiceGuideRecord,
} from "@/services/adminCmsService";

const localizedTextSchema = z.object({
  en: z.string(),
  hi: z.string(),
  gu: z.string(),
  mr: z.string(),
});

const faqItemSchema = z.object({
  question: localizedTextSchema,
  answer: localizedTextSchema,
});

const guideFormSchema = z.object({
  title: localizedTextSchema.refine((v) => v.en.trim().length >= 2, {
    message: "English guide title is required (min 2 characters).",
    path: ["en"],
  }),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
  service: z.string().min(1, "Please select a linked service"),
  introduction: localizedTextSchema,
  applicationStepsText: localizedTextSchema,
  requiredDocumentsText: localizedTextSchema,
  importantInstructionsText: localizedTextSchema,
  commonMistakesText: localizedTextSchema,
  faqs: z.array(faqItemSchema),
  language: z.enum(["en", "hi", "gu", "mr", "all"]),
  status: z.enum(["draft", "published", "archived"]),
  metaTitle: z.string(),
  metaDescription: z.string(),
});

type GuideFormValues = z.infer<typeof guideFormSchema>;

interface GuideFormProps {
  mode: "create" | "edit";
  initialData?: ServiceGuideRecord;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 py-2.5 text-sm text-[#292329] placeholder:text-[#766B71]/70 focus:border-[#643143] focus:outline-none";

function mapGuideValues(record?: ServiceGuideRecord): GuideFormValues {
  const serviceId =
    record?.service && typeof record.service === "object"
      ? record.service._id
      : typeof record?.service === "string"
      ? record.service
      : "";

  return {
    title: { en: record?.title?.en ?? "", hi: record?.title?.hi ?? "", gu: record?.title?.gu ?? "", mr: record?.title?.mr ?? "" },
    slug: record?.slug ?? "",
    service: serviceId,
    introduction: {
      en: record?.introduction?.en ?? "",
      hi: record?.introduction?.hi ?? "",
      gu: record?.introduction?.gu ?? "",
      mr: record?.introduction?.mr ?? "",
    },
    applicationStepsText: {
      en: arrayToLines(record?.applicationSteps?.en),
      hi: arrayToLines(record?.applicationSteps?.hi),
      gu: arrayToLines(record?.applicationSteps?.gu),
      mr: arrayToLines(record?.applicationSteps?.mr),
    },
    requiredDocumentsText: {
      en: arrayToLines(record?.requiredDocuments?.en),
      hi: arrayToLines(record?.requiredDocuments?.hi),
      gu: arrayToLines(record?.requiredDocuments?.gu),
      mr: arrayToLines(record?.requiredDocuments?.mr),
    },
    importantInstructionsText: {
      en: arrayToLines(record?.importantInstructions?.en),
      hi: arrayToLines(record?.importantInstructions?.hi),
      gu: arrayToLines(record?.importantInstructions?.gu),
      mr: arrayToLines(record?.importantInstructions?.mr),
    },
    commonMistakesText: {
      en: arrayToLines(record?.commonMistakes?.en),
      hi: arrayToLines(record?.commonMistakes?.hi),
      gu: arrayToLines(record?.commonMistakes?.gu),
      mr: arrayToLines(record?.commonMistakes?.mr),
    },
    faqs: (record?.faqs ?? []).map((f) => ({
      question: {
        en: f.question?.en ?? "",
        hi: f.question?.hi ?? "",
        gu: f.question?.gu ?? "",
        mr: f.question?.mr ?? "",
      },
      answer: {
        en: f.answer?.en ?? "",
        hi: f.answer?.hi ?? "",
        gu: f.answer?.gu ?? "",
        mr: f.answer?.mr ?? "",
      },
    })),
    language: record?.guideLanguage ?? "all",
    status: record?.status ?? "draft",
    metaTitle: record?.seo?.metaTitle ?? "",
    metaDescription: record?.seo?.metaDescription ?? "",
  };
}

export function GuideForm({ mode, initialData }: GuideFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeLang, setActiveLang] = useState<CmsLang>("en");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");

  const servicesQuery = useAdminServices({ limit: 100 });
  const mutations = useGuideMutations();

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GuideFormValues>({
    resolver: zodResolver(guideFormSchema),
    defaultValues: mapGuideValues(initialData),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "faqs",
  });

  useEffect(() => {
    if (initialData) {
      reset(mapGuideValues(initialData));
    }
  }, [initialData, reset]);

  const englishTitle = watch("title.en");
  const watchedTitle = watch("title");
  const watchedIntro = watch("introduction");

  useEffect(() => {
    if (mode === "create" && !slugTouched && englishTitle) {
      setValue("slug", slugify(englishTitle), { shouldValidate: false });
    }
  }, [englishTitle, mode, slugTouched, setValue]);

  const onSubmit = async (values: GuideFormValues) => {
    const payload: ServiceGuidePayload = {
      title: values.title,
      slug: values.slug.trim(),
      service: values.service,
      introduction: values.introduction,
      applicationSteps: {
        en: linesToArray(values.applicationStepsText.en),
        hi: linesToArray(values.applicationStepsText.hi),
        gu: linesToArray(values.applicationStepsText.gu),
        mr: linesToArray(values.applicationStepsText.mr),
      },
      requiredDocuments: {
        en: linesToArray(values.requiredDocumentsText.en),
        hi: linesToArray(values.requiredDocumentsText.hi),
        gu: linesToArray(values.requiredDocumentsText.gu),
        mr: linesToArray(values.requiredDocumentsText.mr),
      },
      importantInstructions: {
        en: linesToArray(values.importantInstructionsText.en),
        hi: linesToArray(values.importantInstructionsText.hi),
        gu: linesToArray(values.importantInstructionsText.gu),
        mr: linesToArray(values.importantInstructionsText.mr),
      },
      commonMistakes: {
        en: linesToArray(values.commonMistakesText.en),
        hi: linesToArray(values.commonMistakesText.hi),
        gu: linesToArray(values.commonMistakesText.gu),
        mr: linesToArray(values.commonMistakesText.mr),
      },
      faqs: values.faqs.filter(
        (faq) =>
          faq.question.en.trim() ||
          faq.question.hi.trim() ||
          faq.question.gu.trim() ||
          faq.question.mr?.trim()
      ),
      language: values.language,
      status: values.status as ContentStatus,
      seo: {
        metaTitle: values.metaTitle.trim(),
        metaDescription: values.metaDescription.trim(),
      },
    };

    try {
      if (mode === "create") {
        await mutations.create.mutateAsync(payload);
        showToast("Service guide created successfully.", "success");
      } else if (initialData) {
        await mutations.update.mutateAsync({ id: initialData.id, payload });
        showToast("Service guide updated successfully.", "success");
      }
      router.push("/admin/guides");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to save service guide."), "error");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/guides"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#643143] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Service Guides
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[#292329]">
            {mode === "create" ? "Create Service Guide" : "Edit Service Guide"}
          </h1>
          <p className="mt-1 text-xs text-[#766B71]">
            Author step-by-step instructions, common mistakes, and FAQs in English, Hindi, and Gujarati.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/admin/guides">
            <Button variant="outline" size="sm" type="button">
              Cancel
            </Button>
          </Link>
          <Button type="submit" size="sm" disabled={isSubmitting}>
            <Save className="h-4 w-4" />
            {isSubmitting
              ? "Saving..."
              : mode === "create"
              ? "Create Guide"
              : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Metadata & Service Assignment */}
      <Card className="p-5">
        <h2 className="font-heading text-sm font-semibold text-[#292329]">
          Guide Assignment & Publishing
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Linked Service *
            </label>
            <select className={INPUT_CLASS} {...register("service")}>
              <option value="">Select a service</option>
              {(servicesQuery.data?.items ?? []).map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.title.en} ({svc.state})
                </option>
              ))}
            </select>
            {errors.service && (
              <p className="mt-1 text-xs text-red-600">{errors.service.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              URL Slug *
            </label>
            <input
              type="text"
              className={INPUT_CLASS}
              placeholder="e.g. how-to-apply-income-certificate-gujarat"
              {...register("slug", { onChange: () => setSlugTouched(true) })}
            />
            {errors.slug && (
              <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Primary Guide Language Scope
            </label>
            <select className={INPUT_CLASS} {...register("language")}>
              <option value="all">All Languages (EN, HI, GU, MR)</option>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="gu">Gujarati</option>
              <option value="mr">Marathi</option>
            </select>
          </div>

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
        </div>
      </Card>

      {/* Multilingual Guide Content */}
      <Card className="p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Multilingual Instructions ({activeLang.toUpperCase()})
            </h2>
            <p className="text-xs text-[#766B71]">
              Switch tabs to edit English, Hindi, and Gujarati instructions & FAQs.
            </p>
          </div>
          <LanguageTabs
            activeLang={activeLang}
            onChange={setActiveLang}
            completion={{
              en: Boolean(watchedTitle?.en?.trim() && watchedIntro?.en?.trim()),
              hi: Boolean(watchedTitle?.hi?.trim()),
              gu: Boolean(watchedTitle?.gu?.trim()),
              mr: Boolean(watchedTitle?.mr?.trim()),
            }}
          />
        </div>

        {errors.title?.en && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {errors.title.en.message}
          </div>
        )}

        <div className="mt-5 grid gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Guide Title ({activeLang.toUpperCase()}) *
            </label>
            <input
              key={`guide-title-${activeLang}`}
              type="text"
              className={INPUT_CLASS}
              placeholder={`Guide title in ${activeLang.toUpperCase()}`}
              {...register(`title.${activeLang}`)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Introduction ({activeLang.toUpperCase()})
            </label>
            <textarea
              key={`guide-intro-${activeLang}`}
              rows={3}
              className={INPUT_CLASS}
              placeholder={`Helpful overview in ${activeLang.toUpperCase()}`}
              {...register(`introduction.${activeLang}`)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Application Steps ({activeLang.toUpperCase()}) — one step per line
              </label>
              <textarea
                key={`guide-steps-${activeLang}`}
                rows={4}
                className={INPUT_CLASS}
                {...register(`applicationStepsText.${activeLang}`)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Required Documents ({activeLang.toUpperCase()}) — one per line
              </label>
              <textarea
                key={`guide-docs-${activeLang}`}
                rows={4}
                className={INPUT_CLASS}
                {...register(`requiredDocumentsText.${activeLang}`)}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Important Instructions ({activeLang.toUpperCase()}) — one per line
              </label>
              <textarea
                key={`guide-inst-${activeLang}`}
                rows={3}
                className={INPUT_CLASS}
                {...register(`importantInstructionsText.${activeLang}`)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292329]">
                Common Mistakes to Avoid ({activeLang.toUpperCase()}) — one per line
              </label>
              <textarea
                key={`guide-mistakes-${activeLang}`}
                rows={3}
                className={INPUT_CLASS}
                {...register(`commonMistakesText.${activeLang}`)}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* FAQs */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Frequently Asked Questions ({activeLang.toUpperCase()})
            </h2>
            <p className="text-xs text-[#766B71]">
              Add citizen FAQs and answers for the selected language tab.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
              append({
                question: { en: "", hi: "", gu: "", mr: "" },
                answer: { en: "", hi: "", gu: "", mr: "" },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add FAQ
          </Button>
        </div>

        <div className="mt-4 space-y-4">
          {fields.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#EADFE3] p-4 text-center text-xs text-[#766B71]">
              No FAQs added yet. Click &quot;Add FAQ&quot; to include common questions.
            </p>
          ) : (
            fields.map((field, index) => (
              <div
                key={field.id}
                className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/60 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#643143]">
                    FAQ #{index + 1} ({activeLang.toUpperCase()})
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid gap-3">
                  <input
                    key={`faq-q-${field.id}-${activeLang}`}
                    type="text"
                    className={INPUT_CLASS}
                    placeholder={`Question in ${activeLang.toUpperCase()}`}
                    {...register(`faqs.${index}.question.${activeLang}`)}
                  />
                  <textarea
                    key={`faq-a-${field.id}-${activeLang}`}
                    rows={2}
                    className={INPUT_CLASS}
                    placeholder={`Answer in ${activeLang.toUpperCase()}`}
                    {...register(`faqs.${index}.answer.${activeLang}`)}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* SEO */}
      <Card className="p-5">
        <h2 className="font-heading text-sm font-semibold text-[#292329]">
          SEO Metadata
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Meta Title
            </label>
            <input
              type="text"
              className={INPUT_CLASS}
              placeholder="Optional SEO title"
              {...register("metaTitle")}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#292329]">
              Meta Description
            </label>
            <input
              type="text"
              className={INPUT_CLASS}
              placeholder="Optional SEO description"
              {...register("metaDescription")}
            />
          </div>
        </div>
      </Card>
    </form>
  );
}
