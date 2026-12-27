"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CheckSquare,
  Clock,
  ExternalLink,
  Flag,
  Globe,
  IndianRupee,
  Landmark,
  MapPin,
  ShieldCheck,
  Square,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Accordion } from "@/components/common/Accordion";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { ServiceDetailHeader } from "@/components/services/ServiceDetailHeader";
import {
  ServiceStepper,
  type StepperItem,
} from "@/components/services/ServiceStepper";
import { useToast } from "@/contexts/ToastContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  useFeaturedServices,
  usePublicServiceBySlug,
} from "@/hooks/usePublicContent";

const STEP_IDS = [
  "overview",
  "who-can-apply",
  "eligibility",
  "documents",
  "fees-time",
  "steps",
  "tracking",
  "faqs",
  "sources",
] as const;

type StepId = (typeof STEP_IDS)[number];

export function ServiceDetailClient({ slug }: { slug: string }) {
  const { language, t } = useLanguage();
  const { showToast } = useToast();

  const serviceQuery = usePublicServiceBySlug(slug, language);
  const featuredQuery = useFeaturedServices(language);

  const [checkedDocs, setCheckedDocs] = useState<string[]>([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState("");
  const [activeStepId, setActiveStepId] = useState<StepId>("overview");

  const sectionRefs = useRef<Partial<Record<StepId, HTMLElement | null>>>({});
  const programmaticLockUntilRef = useRef<number>(0);

  const tocSections: StepperItem[] = useMemo(
    () => [
      { id: "overview", label: t("serviceDetail.toc.overview") },
      { id: "who-can-apply", label: t("serviceDetail.toc.whoCanApply") },
      { id: "eligibility", label: t("serviceDetail.toc.eligibility") },
      { id: "documents", label: t("serviceDetail.toc.documents") },
      { id: "fees-time", label: t("serviceDetail.toc.feesTime") },
      { id: "steps", label: t("serviceDetail.toc.steps") },
      { id: "tracking", label: t("serviceDetail.toc.tracking") },
      { id: "faqs", label: t("serviceDetail.toc.faqs") },
      { id: "sources", label: t("serviceDetail.toc.sources") },
    ],
    [t]
  );

  const scrollToStep = useCallback((stepId: string) => {
    const typedId = stepId as StepId;
    const targetEl = sectionRefs.current[typedId];
    if (!targetEl) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    programmaticLockUntilRef.current =
      Date.now() + (prefersReducedMotion ? 100 : 750);
    setActiveStepId(typedId);

    // Offset accounts for sticky header (64px) + sticky horizontal stepper (~110px) + breathing room
    const stickyOffset = 188;
    const targetTop =
      targetEl.getBoundingClientRect().top + window.scrollY - stickyOffset;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, []);

  const service = serviceQuery.data;

  useEffect(() => {
    if (!service) return;

    const visibleMap = new Map<StepId, number>();

    const updateActiveFromPositions = () => {
      if (Date.now() < programmaticLockUntilRef.current) return;

      const scrollTop = window.scrollY;
      const viewportBottom = scrollTop + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollTop < 120) {
        setActiveStepId("overview");
        return;
      }

      if (viewportBottom >= docHeight - 36) {
        setActiveStepId("sources");
        return;
      }

      // Pick the section whose top is closest to the reading line (~195px below viewport top)
      const readingLine = 195;
      let bestId: StepId = "overview";
      let bestScore = Number.POSITIVE_INFINITY;

      for (const id of STEP_IDS) {
        const el = sectionRefs.current[id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < readingLine - 40) continue;

        const distance = Math.abs(rect.top - readingLine);
        const intersectionBoost = (visibleMap.get(id) ?? 0) * 60;
        const score = distance - intersectionBoost;

        if (score < bestScore) {
          bestScore = score;
          bestId = id;
        }
      }

      setActiveStepId((prev) => (prev === bestId ? prev : bestId));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as StepId;
          if (entry.isIntersecting) {
            visibleMap.set(id, entry.intersectionRatio);
          } else {
            visibleMap.delete(id);
          }
        }
        updateActiveFromPositions();
      },
      {
        rootMargin: "-180px 0px -45% 0px",
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    for (const id of STEP_IDS) {
      const el = sectionRefs.current[id];
      if (el) observer.observe(el);
    }

    let rafId: number | null = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateActiveFromPositions();
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    updateActiveFromPositions();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [service]);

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

  const activeIndex = STEP_IDS.indexOf(activeStepId);
  const isVerified = service.verificationStatus === "Verified Reference";
  const regionLabel = [service.district, service.unionTerritory, service.state]
    .filter(Boolean)
    .join(", ");

  const renderSectionFooter = (stepIndex: number) => {
    const prevId = stepIndex > 0 ? STEP_IDS[stepIndex - 1] : null;
    const nextId =
      stepIndex < STEP_IDS.length - 1 ? STEP_IDS[stepIndex + 1] : null;

    return (
      <div className="mt-6 flex items-center justify-between border-t border-[#EADFE3]/80 pt-4">
        {prevId ? (
          <button
            type="button"
            onClick={() => scrollToStep(prevId)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#766B71] transition-colors hover:text-[#643143] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t("serviceDetail.previousStep")}
          </button>
        ) : (
          <span />
        )}
        {nextId ? (
          <button
            type="button"
            onClick={() => scrollToStep(nextId)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#643143] transition-colors hover:text-[#522837] cursor-pointer"
          >
            {t("serviceDetail.nextStep")}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <span />
        )}
      </div>
    );
  };

  const getSectionClassName = (id: StepId) => {
    const isActive = activeStepId === id;
    return `scroll-mt-48 rounded-2xl border bg-white p-6 transition-all duration-200 sm:p-7 ${
      isActive
        ? "border-[#643143]/45 shadow-sm ring-1 ring-[#643143]/10"
        : "border-[#EADFE3]"
    }`;
  };

  const renderSectionHeading = (stepNum: number, title: string, id: StepId) => {
    const isActive = activeStepId === id;
    return (
      <div className="flex items-center gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
            isActive
              ? "bg-[#643143] text-white"
              : "bg-[#F8F5F6] text-[#643143] border border-[#EADFE3]"
          }`}
        >
          {stepNum}
        </span>
        <h2 className="font-heading text-xl font-bold text-[#292329]">
          {title}
        </h2>
      </div>
    );
  };

  const hasSidebar =
    (service.importantNotes && service.importantNotes.length > 0) ||
    related.length > 0;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t("nav.services"), href: "/services" },
          { label: service.title },
        ]}
      />

      <ServiceDetailHeader service={service} />

      <DisclaimerBanner compact />

      <ServiceStepper
        steps={tocSections}
        activeStepId={activeStepId}
        onSelectStep={scrollToStep}
        ariaLabel={t("serviceDetail.onThisPage")}
        progressText={t("serviceDetail.stepProgress", {
          current: activeIndex + 1,
          total: STEP_IDS.length,
        })}
        previousLabel={t("serviceDetail.previousStep")}
        nextLabel={t("serviceDetail.nextStep")}
      />

      <div
        className={
          hasSidebar
            ? "grid items-start gap-8 lg:grid-cols-12"
            : "mx-auto max-w-4xl"
        }
      >
        <div className={hasSidebar ? "space-y-8 lg:col-span-9" : "space-y-8"}>
          {/* Step 1: Overview */}
          <section
            id="overview"
            ref={(el) => {
              sectionRefs.current.overview = el;
            }}
            className={getSectionClassName("overview")}
          >
            {renderSectionHeading(1, t("serviceDetail.overview"), "overview")}
            {service.overview ? (
              <p className="mt-4 text-sm leading-relaxed text-[#292329] sm:text-base">
                {service.overview}
              </p>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {service.department && (
                <div className="flex items-start gap-3 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3.5">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#766B71]">
                      {t("serviceDetail.department")}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-[#292329]">
                      {service.department}
                    </p>
                  </div>
                </div>
              )}
              {service.ministry && (
                <div className="flex items-start gap-3 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3.5">
                  <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#766B71]">
                      {t("serviceDetail.ministryLabel")}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-[#292329]">
                      {service.ministry}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3.5">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#766B71]">
                    {t("serviceDetail.levelLabel")}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#292329]">
                    {(service.governmentLevel || service.level).toUpperCase()}
                  </p>
                </div>
              </div>
              {regionLabel && (
                <div className="flex items-start gap-3 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#766B71]">
                      {t("serviceDetail.applicableRegion")}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-[#292329]">
                      {regionLabel}
                    </p>
                  </div>
                </div>
              )}
            </div>
            {renderSectionFooter(0)}
          </section>

          {/* Step 2: Who can apply? */}
          <section
            id="who-can-apply"
            ref={(el) => {
              sectionRefs.current["who-can-apply"] = el;
            }}
            className={getSectionClassName("who-can-apply")}
          >
            {renderSectionHeading(
              2,
              t("serviceDetail.whoCanApply"),
              "who-can-apply"
            )}
            {service.whoCanApply.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {service.whoCanApply.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/70 p-3.5 text-sm text-[#292329]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
            {renderSectionFooter(1)}
          </section>

          {/* Step 3: Eligibility conditions */}
          <section
            id="eligibility"
            ref={(el) => {
              sectionRefs.current.eligibility = el;
            }}
            className={getSectionClassName("eligibility")}
          >
            {renderSectionHeading(
              3,
              t("serviceDetail.eligibility"),
              "eligibility"
            )}
            {service.eligibilityConditions.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {service.eligibilityConditions.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/70 p-3.5 text-sm text-[#292329]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
            {renderSectionFooter(2)}
          </section>

          {/* Step 4: Required documents */}
          <section
            id="documents"
            ref={(el) => {
              sectionRefs.current.documents = el;
            }}
            className={getSectionClassName("documents")}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              {renderSectionHeading(
                4,
                t("serviceDetail.requiredDocs"),
                "documents"
              )}
              {service.requiredDocuments.length > 0 && (
                <span className="rounded-full bg-[#F8F5F6] px-3 py-1 text-xs font-semibold text-[#643143]">
                  {t("serviceDetail.readyCount", {
                    checked: checkedDocs.length,
                    total: service.requiredDocuments.length,
                  })}
                </span>
              )}
            </div>

            {service.requiredDocuments.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {service.requiredDocuments.map((doc) => {
                  const isChecked = checkedDocs.includes(doc);
                  return (
                    <li key={doc}>
                      <button
                        type="button"
                        onClick={() => toggleDoc(doc)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                          isChecked
                            ? "border-[#643143]/40 bg-[#F8F5F6]"
                            : "border-[#EADFE3] bg-white hover:bg-[#F8F5F6]/50"
                        }`}
                      >
                        <span className="flex items-start gap-2.5 text-sm text-[#292329]">
                          {isChecked ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#766B71]" />
                          )}
                          <span
                            className={
                              isChecked ? "line-through text-[#766B71]" : ""
                            }
                          >
                            {doc}
                          </span>
                        </span>
                        <Badge variant="burgundy">
                          {t("serviceDetail.mandatory")}
                        </Badge>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}

            {service.optionalDocuments.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#766B71]">
                  {t("serviceDetail.optionalDocs")}
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {service.optionalDocuments.map((doc) => (
                    <li
                      key={doc}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/60 p-3 text-sm text-[#292329]"
                    >
                      <span>{doc}</span>
                      <Badge variant="neutral">
                        {t("serviceDetail.optionalBadge")}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {renderSectionFooter(3)}
          </section>

          {/* Step 5: Fees & processing time */}
          <section
            id="fees-time"
            ref={(el) => {
              sectionRefs.current["fees-time"] = el;
            }}
            className={getSectionClassName("fees-time")}
          >
            {renderSectionHeading(5, t("serviceDetail.feesTime"), "fees-time")}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#766B71]">
                  <IndianRupee className="h-3.5 w-3.5 text-[#643143]" />
                  <span>{t("serviceDetail.applicationFees")}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#292329]">
                  {service.applicationFees ||
                    t("serviceDetail.sectionUnavailable")}
                </p>
              </div>
              <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#766B71]">
                  <Clock className="h-3.5 w-3.5 text-[#643143]" />
                  <span>{t("serviceDetail.processingTime")}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-[#292329]">
                  {service.processingTime ||
                    t("serviceDetail.sectionUnavailable")}
                </p>
              </div>
            </div>
            {renderSectionFooter(4)}
          </section>

          {/* Step 6: Step-by-step process */}
          <section
            id="steps"
            ref={(el) => {
              sectionRefs.current.steps = el;
            }}
            className={getSectionClassName("steps")}
          >
            {renderSectionHeading(6, t("serviceDetail.steps"), "steps")}
            {service.steps.length > 0 ? (
              <ol className="mt-4 space-y-3.5">
                {service.steps.map((step) => (
                  <li
                    key={step.stepNumber}
                    className="flex gap-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/50 p-4"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#643143] text-xs font-bold text-white">
                      {step.stepNumber}
                    </span>
                    <div>
                      <h3 className="font-heading text-sm font-semibold text-[#292329]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#766B71]">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
            {renderSectionFooter(5)}
          </section>

          {/* Step 7: How to track */}
          <section
            id="tracking"
            ref={(el) => {
              sectionRefs.current.tracking = el;
            }}
            className={getSectionClassName("tracking")}
          >
            {renderSectionHeading(7, t("serviceDetail.tracking"), "tracking")}
            <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm leading-relaxed text-[#292329]">
              {service.trackingGuide || t("serviceDetail.sectionUnavailable")}
            </p>
            {service.trackingUrl && (
              <div className="mt-4">
                <a
                  href={service.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm">
                    {t("serviceDetail.trackStatus")}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              </div>
            )}
            {renderSectionFooter(6)}
          </section>

          {/* Step 8: FAQs */}
          <section
            id="faqs"
            ref={(el) => {
              sectionRefs.current.faqs = el;
            }}
            className={getSectionClassName("faqs")}
          >
            <div className="mb-4">
              {renderSectionHeading(8, t("serviceDetail.faqs"), "faqs")}
            </div>
            {service.faqs.length > 0 ? (
              <Accordion items={service.faqs} />
            ) : (
              <p className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
            {renderSectionFooter(7)}
          </section>

          {/* Step 9: Official source & verification */}
          <section
            id="sources"
            ref={(el) => {
              sectionRefs.current.sources = el;
            }}
            className={getSectionClassName("sources")}
          >
            {renderSectionHeading(
              9,
              t("serviceDetail.officialSourceTitle"),
              "sources"
            )}
            <div className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#292329]">
                  {service.officialPortalName}
                </p>
                {isVerified ? (
                  <Badge variant="success">
                    <ShieldCheck className="h-3 w-3" />
                    {t("serviceDetail.verifiedReference")}
                  </Badge>
                ) : (
                  <Badge variant="neutral">
                    {t("serviceDetail.pendingReview")}
                  </Badge>
                )}
              </div>
              <p className="mt-1.5 break-all text-xs text-[#766B71]">
                URL: {service.officialUrl}
                {service.lastVerifiedDate
                  ? ` · ${t("serviceDetail.lastVerified")} ${service.lastVerifiedDate}`
                  : ""}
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
            </div>
            {renderSectionFooter(8)}
          </section>
        </div>

        {hasSidebar && (
          <aside className="space-y-6 lg:col-span-3 lg:sticky lg:top-44">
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

            {related.length > 0 && (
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
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
