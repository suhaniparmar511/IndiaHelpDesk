"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckSquare, Printer, RotateCcw, Square } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePublicServices } from "@/hooks/usePublicContent";

export function ChecklistClient() {
  const { language, t } = useLanguage();
  const searchParams = useSearchParams();
  const servicesQuery = usePublicServices({ lang: language, limit: 50 });
  const localizedServices = servicesQuery.data?.items ?? [];

  const initialSlug = searchParams.get("service") || "";
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [checked, setChecked] = useState<string[]>([]);

  const service =
    localizedServices.find((s) => s.slug === selectedSlug) ||
    localizedServices[0];

  if (servicesQuery.isLoading || !service) {
    return (
      <Card className="h-64 animate-pulse p-6">
        <div className="h-6 w-48 rounded bg-[#F8F5F6]" />
      </Card>
    );
  }

  const allDocs = [...service.requiredDocuments, ...service.optionalDocuments];
  const progress =
    allDocs.length > 0 ? Math.round((checked.length / allDocs.length) * 100) : 0;

  const toggleDoc = (doc: string) => {
    setChecked((prev) =>
      prev.includes(doc) ? prev.filter((d) => d !== doc) : [...prev, doc]
    );
  };

  return (
    <>
      <Breadcrumbs items={[{ label: t("footer.documentChecklist") }]} />
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-[#292329]">
          {t("checklist.title")}
        </h1>
        <p className="mt-2 text-sm text-[#766B71] sm:text-base">
          {t("checklist.subtitle")}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Card className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex-1">
                <label
                  htmlFor="checklist-service"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#766B71]"
                >
                  {t("checklist.selectService")}
                </label>
                <select
                  id="checklist-service"
                  value={service.slug}
                  onChange={(e) => {
                    setSelectedSlug(e.target.value);
                    setChecked([]);
                  }}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm text-[#292329]"
                >
                  {localizedServices.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title} ({s.state})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 no-print">
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setChecked([])}
                >
                  <RotateCcw className="h-4 w-4" />
                  {t("common.reset")}
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => window.print()}
                >
                  <Printer className="h-4 w-4" />
                  {t("common.print")}
                </Button>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-medium text-[#292329]">
                <span>
                  {t("checklist.progressLabel", {
                    checked: checked.length,
                    total: allDocs.length,
                  })}
                </span>
                <span className="text-[#643143]">{progress}%</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#F8F5F6]">
                <div
                  className="h-full rounded-full bg-[#643143] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-8 space-y-6">
              <div>
                <h2 className="font-heading text-base font-semibold text-[#292329]">
                  {t("checklist.requiredDocs")}
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {service.requiredDocuments.map((doc) => {
                    const isChecked = checked.includes(doc);
                    return (
                      <li key={doc}>
                        <button
                          type="button"
                          onClick={() => toggleDoc(doc)}
                          className="flex w-full items-center gap-3 rounded-xl border border-[#EADFE3] bg-white px-4 py-3 text-left text-sm transition-colors hover:border-[#643143]/50 cursor-pointer"
                        >
                          {isChecked ? (
                            <CheckSquare className="h-5 w-5 shrink-0 text-[#643143]" />
                          ) : (
                            <Square className="h-5 w-5 shrink-0 text-[#766B71]" />
                          )}
                          <span
                            className={
                              isChecked
                                ? "line-through text-[#766B71]"
                                : "text-[#292329]"
                            }
                          >
                            {doc}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {service.optionalDocuments.length > 0 && (
                <div>
                  <h2 className="font-heading text-base font-semibold text-[#292329]">
                    {t("checklist.optionalDocs")}
                  </h2>
                  <ul className="mt-3 space-y-2.5">
                    {service.optionalDocuments.map((doc) => {
                      const isChecked = checked.includes(doc);
                      return (
                        <li key={doc}>
                          <button
                            type="button"
                            onClick={() => toggleDoc(doc)}
                            className="flex w-full items-center gap-3 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] px-4 py-3 text-left text-sm transition-colors hover:border-[#643143]/50 cursor-pointer"
                          >
                            {isChecked ? (
                              <CheckSquare className="h-5 w-5 shrink-0 text-[#643143]" />
                            ) : (
                              <Square className="h-5 w-5 shrink-0 text-[#766B71]" />
                            )}
                            <span
                              className={
                                isChecked
                                  ? "line-through text-[#766B71]"
                                  : "text-[#292329]"
                              }
                            >
                              {doc}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-4 no-print">
          <IllustrationSlot
            name="document-checklist"
            title={t("checklist.illustrationTitle")}
            caption={t("checklist.illustrationCaption")}
          />
          <Card className="bg-[#F8F5F6] p-5 text-xs leading-relaxed text-[#766B71]">
            <strong className="block font-semibold text-[#292329]">
              {t("checklist.importantNoteTitle")}
            </strong>
            {t("checklist.importantNoteText")}{" "}
            <span className="font-medium text-[#643143]">
              {service.officialPortalName}
            </span>
            .
          </Card>
        </div>
      </div>
    </>
  );
}
