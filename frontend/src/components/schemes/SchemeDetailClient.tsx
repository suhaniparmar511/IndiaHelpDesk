"use client";

import Link from "next/link";
import {
  BookOpen,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  ListOrdered,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { BookmarkButton } from "@/components/common/BookmarkButton";
import { Card } from "@/components/common/Card";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  useFeaturedSchemes,
  usePublicSchemeBySlug,
} from "@/hooks/usePublicContent";

export function SchemeDetailClient({ slug }: { slug: string }) {
  const { language, t } = useLanguage();
  const schemeQuery = usePublicSchemeBySlug(slug, language);
  const featuredQuery = useFeaturedSchemes(language);

  if (schemeQuery.isLoading) {
    return (
      <div className="space-y-4 py-8">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#EADFE3]/60" />
        <Card className="h-64 animate-pulse p-8">
          <div className="h-6 w-48 rounded bg-[#F8F5F6]" />
        </Card>
      </div>
    );
  }

  const scheme = schemeQuery.data;
  if (!scheme) {
    return (
      <Card className="p-8 text-center">
        <h1 className="font-heading text-xl font-bold text-[#292329]">
          {t("schemes.notFoundTitle")}
        </h1>
        <p className="mt-2 text-sm text-[#766B71]">
          {t("schemes.notFoundDesc")}
        </p>
        <div className="mt-5">
          <Link href="/schemes">
            <Button size="sm">{t("schemes.browseAll")}</Button>
          </Link>
        </div>
      </Card>
    );
  }

  // Prioritize related schemes sharing the same beneficiary audience
  const allOther = (featuredQuery.data ?? []).filter(
    (s) => s.slug !== scheme.slug
  );
  const sameAudience = allOther.filter((s) => s.audience === scheme.audience);
  const otherAudience = allOther.filter((s) => s.audience !== scheme.audience);
  const related = [...sameAudience, ...otherAudience].slice(0, 3);

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t("nav.schemes"), href: "/schemes" },
          { label: scheme.title },
        ]}
      />

      {/* Redesigned Scheme Detail Header Card */}
      <div className="overflow-hidden rounded-2xl border border-[#EADFE3] bg-white shadow-xs">
        <div className="h-1.5 w-full bg-[#643143]" aria-hidden="true" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="burgundy">
                {t(`schemes.audiences.${scheme.audience}`)}
              </Badge>
              <Badge variant="neutral">
                {scheme.level === "central"
                  ? t("schemes.centralLabel")
                  : t("schemes.stateLabel")}{" "}
                · {scheme.state}
              </Badge>
              {scheme.lastVerifiedDate && (
                <Badge variant="success">
                  <ShieldCheck className="h-3 w-3" />
                  {t("serviceDetail.verifiedReference")}
                </Badge>
              )}
            </div>
            <BookmarkButton
              itemType="scheme"
              itemSlug={scheme.slug}
              itemTitle={scheme.title}
            />
          </div>

          <h1 className="mt-4 font-heading text-3xl font-bold leading-tight text-[#292329] sm:text-4xl">
            {scheme.title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#766B71] sm:text-base">
            {scheme.shortBenefit}
          </p>

          {(scheme.ministry || scheme.lastVerifiedDate) && (
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#EADFE3] pt-4 text-xs text-[#766B71]">
              {scheme.ministry && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                  <span>
                    <strong className="text-[#292329]">
                      {t("schemes.ministryPrefix")}
                    </strong>{" "}
                    {scheme.ministry}
                  </span>
                </span>
              )}
              {scheme.lastVerifiedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarCheck className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                  <span>
                    <strong className="text-[#292329]">
                      {t("serviceDetail.lastVerified")}
                    </strong>{" "}
                    {scheme.lastVerifiedDate}
                  </span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <DisclaimerBanner compact />

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Main Scheme Content */}
        <div className="space-y-6 lg:col-span-8">
          {/* Scheme Overview */}
          <section className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
                <BookOpen className="h-4.5 w-4.5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {t("schemes.overview")}
              </h2>
            </div>
            {scheme.overview ? (
              <p className="mt-4 text-sm leading-relaxed text-[#292329] sm:text-base">
                {scheme.overview}
              </p>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          {/* Key Benefits */}
          <section className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
                <Sparkles className="h-4.5 w-4.5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {t("schemes.keyBenefits")}
              </h2>
            </div>
            {scheme.benefits.length > 0 ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {scheme.benefits.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/70 p-3.5 text-sm leading-relaxed text-[#292329]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          {/* Eligibility Criteria */}
          <section className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
                <ClipboardCheck className="h-4.5 w-4.5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {t("schemes.eligibilityCriteria")}
              </h2>
            </div>
            {scheme.eligibilityCriteria.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {scheme.eligibilityCriteria.map((c) => (
                  <li
                    key={c}
                    className="flex items-start gap-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/60 p-3.5 text-sm leading-relaxed text-[#292329]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          {/* Required Documents */}
          <section className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
                <FileCheck2 className="h-4.5 w-4.5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {t("schemes.requiredDocs")}
              </h2>
            </div>
            {scheme.requiredDocuments.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {scheme.requiredDocuments.map((d) => (
                  <li
                    key={d}
                    className="flex items-start gap-2.5 rounded-xl border border-[#EADFE3] bg-white p-3.5 text-sm text-[#292329]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>

          {/* Application Procedure */}
          <section className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
                <ListOrdered className="h-4.5 w-4.5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {t("schemes.applicationProcedure")}
              </h2>
            </div>
            {scheme.applicationProcedure.length > 0 ? (
              <ol className="mt-4 space-y-3.5">
                {scheme.applicationProcedure.map((step, index) => (
                  <li
                    key={`${index}-${step}`}
                    className="flex gap-3.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/50 p-4 text-sm leading-relaxed text-[#292329]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#643143] text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-sm text-[#766B71]">
                {t("serviceDetail.sectionUnavailable")}
              </p>
            )}
          </section>
        </div>

        {/* Right Sidebar: Official Application Link & Related Schemes */}
        <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-24">
          {scheme.officialUrl && (
            <Card className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6 shadow-xs">
              <h2 className="font-heading text-base font-bold text-[#292329]">
                {t("schemes.officialAppLink")}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#766B71]">
                {t("schemes.applyDirectlyOn", {
                  portal: scheme.officialPortalName,
                })}
              </p>
              <a
                href={scheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 block"
              >
                <Button className="h-10 w-full bg-[#643143] text-white hover:bg-[#643546] active:bg-[#522837]">
                  {t("schemes.visitOfficialPortal")}
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </Card>
          )}

          {related.length > 0 && (
            <Card className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs">
              <h2 className="font-heading text-base font-bold text-[#292329]">
                {t("schemes.relatedSchemes")}
              </h2>
              <ul className="mt-4 space-y-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/schemes/${item.slug}`}
                      className="block rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/40 p-3.5 transition-colors hover:border-[#643143]/50 hover:bg-[#F8F5F6]"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="burgundy">
                          {t(`schemes.audiences.${item.audience}`)}
                        </Badge>
                        <span className="text-[11px] font-medium text-[#766B71]">
                          {item.state}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 font-heading text-sm font-semibold text-[#292329]">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#766B71]">
                        {item.shortBenefit}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
