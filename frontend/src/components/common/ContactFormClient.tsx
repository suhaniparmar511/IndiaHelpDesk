"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  HelpCircle,
  Mail,
  MessageSquareWarning,
  Send,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiClient } from "@/lib/apiClient";

export function ContactFormClient() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const contactSchema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(2, t("contact.nameError")),
        email: z.string().trim().email(t("contact.emailError")),
        topic: z.enum([
          "General Feedback",
          "Report Incorrect Information",
          "Broken Official Link",
        ]),
        message: z.string().trim().min(10, t("contact.messageError")),
      }),
    [t]
  );

  type ContactFormValues = z.infer<typeof contactSchema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      topic: "General Feedback",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitError(null);
    try {
      await apiClient.post("/feedback", {
        name: values.name,
        email: values.email,
        subject: values.topic,
        message: values.message,
      });
      reset();
      setSubmitted(true);
      showToast(t("contact.toastSuccess"), "success");
    } catch (err: unknown) {
      const apiMsg =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: string } } }).response
          ?.data?.message === "string"
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : null;
      const msg = apiMsg || t("contact.messageError");
      setSubmitError(msg);
      showToast(msg, "error");
    }
  };

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("footer.contactFeedback") }]} />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] text-[#643143]">
          <Mail className="h-6 w-6" />
        </span>
        <div className="max-w-2xl">
          <h1 className="font-heading text-3xl font-bold text-[#292329] sm:text-4xl">
            {t("contact.title")}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71] sm:text-base">
            {t("contact.subtitle")}
          </p>
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-8">
            {submitted && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <p>{t("contact.toastSuccess")}</p>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                {submitError}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
              noValidate
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label={t("contact.nameLabel")}
                  placeholder={t("contact.namePlaceholder")}
                  error={errors.name?.message}
                  {...register("name")}
                />

                <Input
                  label={t("contact.emailLabel")}
                  type="email"
                  placeholder={t("contact.emailPlaceholder")}
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-sm font-medium text-[#292329]"
                >
                  {t("contact.topicLabel")}
                </label>
                <select
                  id="contact-topic"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
                  {...register("topic")}
                >
                  <option value="General Feedback">
                    {t("contact.topicFeedback")}
                  </option>
                  <option value="Report Incorrect Information">
                    {t("contact.topicCorrection")}
                  </option>
                  <option value="Broken Official Link">
                    {t("contact.topicBrokenLink")}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-[#292329]"
                >
                  {t("contact.messageLabel")}
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  placeholder={t("contact.messagePlaceholder")}
                  className="mt-1.5 w-full rounded-lg border border-[#EADFE3] bg-white p-3.5 text-sm text-[#292329] placeholder:text-[#766B71] focus:border-[#643143] focus:outline-none"
                  {...register("message")}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-700">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="w-full bg-[#643143] text-white hover:bg-[#643546] active:bg-[#522837] sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? t("contact.submitting") : t("contact.submit")}
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <Card className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6 shadow-xs">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EADFE3] bg-white text-[#643143]">
              <Mail className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-[#292329]">
              {t("contact.directSupport")}
            </h2>
            <p className="mt-1.5 text-sm text-[#766B71]">
              {t("contact.emailLine")}
            </p>
          </Card>

          <Card className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
              <MessageSquareWarning className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-[#292329]">
              {t("contact.reportingTitle")}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#766B71]">
              {t("contact.reportingDesc")}
            </p>
          </Card>

          <Card className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
              <HelpCircle className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-heading text-base font-bold text-[#292329]">
              {t("faq.title")}
            </h2>
            <p className="mt-1.5 text-sm text-[#766B71]">{t("faq.subtitle")}</p>
            <Link
              href="/faq"
              className="mt-4 inline-flex text-sm font-semibold text-[#643143] hover:underline"
            >
              {t("faq.breadcrumb")}
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
