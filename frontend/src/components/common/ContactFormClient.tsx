"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, MessageSquareWarning, Send } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { useLanguage } from "@/contexts/LanguageContext";

export function ContactFormClient() {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const contactSchema = useMemo(
    () =>
      z.object({
        name: z.string().min(2, t("contact.nameError")),
        email: z.string().email(t("contact.emailError")),
        topic: z.enum([
          "General Feedback",
          "Report Incorrect Information",
          "Broken Official Link",
        ]),
        message: z.string().min(10, t("contact.messageError")),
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

  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 250));
    reset();
    showToast(t("contact.toastSuccess"), "success");
  };

  return (
    <>
      <Breadcrumbs items={[{ label: t("footer.contactFeedback") }]} />
      <div className="mb-8 max-w-2xl">
        <h1 className="font-heading text-3xl font-bold text-[#292329]">
          {t("contact.title")}
        </h1>
        <p className="mt-2 text-sm text-[#766B71] sm:text-base">
          {t("contact.subtitle")}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card className="p-6 sm:p-8">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
              noValidate
            >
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

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-sm font-medium text-[#292329]"
                >
                  {t("contact.topicLabel")}
                </label>
                <select
                  id="contact-topic"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 text-sm text-[#292329]"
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
                  rows={4}
                  placeholder={t("contact.messagePlaceholder")}
                  className="mt-1.5 w-full rounded-lg border border-[#EADFE3] bg-white p-3.5 text-sm text-[#292329] placeholder:text-[#766B71]"
                  {...register("message")}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-700">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" disabled={isSubmitting}>
                <Send className="h-4 w-4" />
                {isSubmitting ? t("contact.submitting") : t("contact.submit")}
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <Card className="bg-[#F8F5F6] p-6">
            <Mail className="h-5 w-5 text-[#643143]" />
            <h2 className="mt-3 font-heading text-base font-semibold text-[#292329]">
              {t("contact.directSupport")}
            </h2>
            <p className="mt-1.5 text-sm text-[#766B71]">
              {t("contact.emailLine")}
            </p>
          </Card>

          <Card className="p-6">
            <MessageSquareWarning className="h-5 w-5 text-[#643143]" />
            <h2 className="mt-3 font-heading text-base font-semibold text-[#292329]">
              {t("contact.reportingTitle")}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#766B71]">
              {t("contact.reportingDesc")}
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
