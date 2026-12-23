"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  ExternalLink,
  Flag,
  ShieldCheck,
  Square,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { BookmarkButton } from "@/components/common/BookmarkButton";
import { Accordion } from "@/components/common/Accordion";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { useToast } from "@/contexts/ToastContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  useFeaturedServices,
  usePublicServiceBySlug,
} from "@/hooks/usePublicContent";

export function ServiceDetailClient({ slug }: { slug: string }) {
  const { language, t } = useLanguage();
  const { showToast } = useToast();

  const serviceQuery = usePublicServiceBySlug(slug, language);
  const featuredQuery = useFeaturedServices(language);

  const [checkedDocs, setCheckedDocs] = useState<string[]>([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState("");

  if (serviceQuery.isLoading) {
    return (
      <div className="space-y-4 py-8">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#EADFE3]/60" />
        <Card className="h-72 animate-pulse p-8">
          <div className="h-6 w-48 rounded bg-[#F8F5F6]" />
        </Card>
      </div>
    );
  }

  const service = serviceQuery.data;
  if (!service) {
    return (
      <Card className="p-8 text-center">
        <h1 className="font-heading text-xl font-bold text-[#292329]">
          {t("serviceDetail.notFoundTitle")}
        </h1>
        <p className="mt-2 text-sm text-[#766B71]">
          {t("serviceDetail.notFoundDesc")}
        </p>
        <div className="mt-5">
          <Link href="/services">
            <Button size="sm">{t("serviceDetail.browseAll")}</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const related = (featuredQuery.data ?? [])
    .filter((s) => s.slug !== service.slug)
    .slice(0, 3);

  const tocSections = [
    { id: "overview", label: t("serviceDetail.toc.overview") },
    { id: "who-can-apply", label: t("serviceDetail.toc.whoCanApply") },
    { id: "eligibility", label: t("serviceDetail.toc.eligibility") },
    { id: "documents", label: t("serviceDetail.toc.documents") },
    { id: "fees-time", label: t("serviceDetail.toc.feesTime") },
    { id: "steps", label: t("serviceDetail.toc.steps") },
    { id: "tracking", label: t("serviceDetail.toc.tracking") },
    { id: "faqs", label: t("serviceDetail.toc.faqs") },
    { id: "sources", label: t("serviceDetail.toc.sources") },
  ];

  const toggleDoc = (doc: string) => {
    setCheckedDocs((prev) =>
      prev.includes(doc) ? prev.filter((d) => d !== doc) : [...prev, doc]
    );
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportNote.trim()) return;
    setReportNote("");
    setReportOpen(false);
    showToast(t("serviceDetail.reportToast"), "success");
  };

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: t("nav.services"), href: "/services" },
          { label: service.title },
        ]}
      />

      <div className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="burgundy">{service.categoryName}</Badge>
            <Badge variant="neutral">{service.state}</Badge>
            <Badge variant="success">
              <ShieldCheck className="h-3 w-3" />
              {t("serviceDetail.verifiedReference")}
            </Badge>
          </div>
          <BookmarkButton
            itemType="service"
            itemSlug={service.slug}
            itemTitle={service.title}
          />
        </div>

        <h1 className="mt-4 font-heading text-3xl font-bold text-[#292329] sm:text-4xl">
          {service.title}
        </h1>
        <p className="mt-2 max-w-3xl text-base text-[#766B71]">
          {service.shortDescription}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#766B71]">
          <span>
            <strong className="text-[#292329]">
              {t("serviceDetail.department")}
            </strong>{" "}
            {service.department}
          </span>
          {service.ministry && (
            <span>
              <strong className="text-[#292329]">
                {t("serviceDetail.ministryLabel")}
              </strong>{" "}
              {service.ministry}
            </span>
          )}
          <span>
            <strong className="text-[#292329]">
              {t("serviceDetail.levelLabel")}
            </strong>{" "}
            {(service.governmentLevel || service.level).toUpperCase()}
          </span>
          <span>
            <strong className="text-[#292329]">
              {t("serviceDetail.lastVerified")}
            </strong>{" "}
            {service.lastVerifiedDate}
          </span>
        </div>

        {service.translationMissing && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
          >
            {t("serviceDetail.translationPendingNotice")}
          </div>
        )}
      </div>

      <DisclaimerBanner compact />

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <nav
            aria-label={t("serviceDetail.onThisPage")}
            className="sticky top-24 rounded-2xl border border-[#EADFE3] bg-white p-5"
          >
            <h2 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#766B71]">
              {t("serviceDetail.onThisPage")}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {tocSections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className="block rounded-md px-2 py-1 text-[#766B71] transition-colors hover:bg-[#F8F5F6] hover:text-[#643143]"
                  >
                    {sec.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="space-y-8 lg:col-span-6">
          <section id="overview" className="scroll-mt-24">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.overview")}
            </h2>
            {service.overview ? (
              <p className="mt-2.5 text-sm leading-relaxed text-[#766B71] sm:text-base">
                {service.overview}
              </p>
            ) : (
              <p className="mt-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          <section id="who-can-apply" className="scroll-mt-24 border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.whoCanApply")}
            </h2>
            {service.whoCanApply.length > 0 ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#766B71]">
                {service.whoCanApply.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          <section id="eligibility" className="scroll-mt-24 border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.eligibility")}
            </h2>
            {service.eligibilityConditions.length > 0 ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#766B71]">
                {service.eligibilityConditions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          <section id="documents" className="scroll-mt-24 border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.documents")}
            </h2>
            {service.requiredDocuments.length > 0 ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#292329]">
                {service.requiredDocuments.map((doc) => (
                  <li key={doc}>{doc}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
            {service.optionalDocuments.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#766B71]">
                  {t("serviceDetail.optionalDocs")}
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#766B71]">
                  {service.optionalDocuments.map((doc) => (
                    <li key={doc}>{doc}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section id="fees-time" className="scroll-mt-24 border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.feesTime")}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Card className="bg-[#F8F5F6] p-4">
                <p className="text-xs font-semibold uppercase text-[#766B71]">
                  {t("serviceDetail.applicationFees")}
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#292329]">
                  {service.applicationFees || t("serviceDetail.sectionUnavailable")}
                </p>
              </Card>
              <Card className="bg-[#F8F5F6] p-4">
                <p className="text-xs font-semibold uppercase text-[#766B71]">
                  {t("serviceDetail.processingTime")}
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#292329]">
                  {service.processingTime || t("serviceDetail.sectionUnavailable")}
                </p>
              </Card>
            </div>
          </section>

          <section id="steps" className="scroll-mt-24 border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.steps")}
            </h2>
            {service.steps.length > 0 ? (
              <ol className="mt-4 space-y-4">
                {service.steps.map((step) => (
                  <li
                    key={step.stepNumber}
                    className="flex gap-4 rounded-xl border border-[#EADFE3] bg-white p-4"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#643143] text-xs font-bold text-white">
                      {step.stepNumber}
                    </span>
                    <div>
                      <h3 className="font-heading text-sm font-semibold text-[#292329]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#766B71]">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          <section id="tracking" className="scroll-mt-24 border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.tracking")}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#766B71]">
              {service.trackingGuide || t("serviceDetail.sectionUnavailable")}
            </p>
          </section>

          <section id="faqs" className="scroll-mt-24 border-t border-[#EADFE3] pt-6">
            <h2 className="mb-4 font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.faqs")}
            </h2>
            {service.faqs.length > 0 ? (
              <Accordion items={service.faqs} />
            ) : (
              <p className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          <section id="sources" className="scroll-mt-24 border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("serviceDetail.toc.sources")}
            </h2>
            <Card className="mt-4 bg-[#F8F5F6] p-5">
              <p className="text-sm font-semibold text-[#292329]">
                {service.officialPortalName}
              </p>
              <p className="mt-1 text-xs text-[#766B71]">
                URL: {service.officialUrl} · {t("serviceDetail.lastVerified")}{" "}
                {service.lastVerifiedDate}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={service.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="md">
                    {t("serviceDetail.visitOfficialPortal")}
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setReportOpen((v) => !v)}
                >
                  <Flag className="h-4 w-4" />
                  {t("serviceDetail.reportIncorrect")}
                </Button>
              </div>

              {reportOpen && (
                <form
                  onSubmit={handleReportSubmit}
                  className="mt-4 space-y-3 border-t border-[#EADFE3] pt-4"
                >
                  <label
                    htmlFor="report-note"
                    className="block text-xs font-medium text-[#292329]"
                  >
                    {t("serviceDetail.reportLabel")}
                  </label>
                  <textarea
                    id="report-note"
                    rows={3}
                    value={reportNote}
                    onChange={(e) => setReportNote(e.target.value)}
                    placeholder={t("serviceDetail.reportPlaceholder")}
                    className="w-full rounded-lg border border-[#EADFE3] bg-white p-3 text-sm text-[#292329]"
                    required
                  />
                  <Button type="submit" size="sm">
                    {t("serviceDetail.submitReport")}
                  </Button>
                </form>
              )}
            </Card>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-3">
          <Card className="p-5">
            <h2 className="font-heading text-base font-semibold text-[#292329]">
              {t("serviceDetail.quickChecklist")}
            </h2>
            <p className="mt-1 text-xs text-[#766B71]">
              {t("serviceDetail.readyCount", {
                checked: checkedDocs.length,
                total: service.requiredDocuments.length,
              })}
            </p>
            <ul className="mt-4 space-y-2.5">
              {service.requiredDocuments.map((doc) => {
                const isChecked = checkedDocs.includes(doc);
                return (
                  <li key={doc}>
                    <button
                      type="button"
                      onClick={() => toggleDoc(doc)}
                      className="flex w-full items-start gap-2.5 text-left text-xs text-[#292329] cursor-pointer"
                    >
                      {isChecked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#766B71]" />
                      )}
                      <span className={isChecked ? "line-through text-[#766B71]" : ""}>
                        {doc}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Link
              href={`/checklist?service=${service.slug}`}
              className="mt-4 block text-xs font-semibold text-[#643143] hover:underline"
            >
              {t("serviceDetail.openFullChecklist")}
            </Link>
          </Card>

          <Card className="bg-[#F8F5F6] p-5">
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              {t("serviceDetail.officialWebsite")}
            </h2>
            <p className="mt-1.5 text-xs text-[#766B71]">
              {t("serviceDetail.redirectNote", {
                portal: service.officialPortalName,
              })}
            </p>
            <a
              href={service.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 block"
            >
              <Button className="w-full" size="md">
                {t("serviceDetail.applyOfficial")}
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
            {service.trackingUrl && (
              <a
                href={service.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 block"
              >
                <Button variant="outline" className="w-full" size="sm">
                  {t("serviceDetail.trackStatus")}
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </a>
            )}
          </Card>

          {service.importantNotes && service.importantNotes.length > 0 && (
            <Card className="p-5">
              <h2 className="font-heading text-sm font-semibold text-[#292329]">
                {t("serviceDetail.importantNotes")}
              </h2>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-[#766B71]">
                {service.importantNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-5">
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              {t("serviceDetail.relatedServices")}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/services/${item.slug}`}
                    className="block rounded-lg border border-[#EADFE3] p-3 text-xs font-medium text-[#292329] hover:border-[#643143] hover:text-[#643143]"
                  >
                    {item.title}
                    <span className="mt-0.5 block font-normal text-[#766B71]">
                      {item.state}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}
