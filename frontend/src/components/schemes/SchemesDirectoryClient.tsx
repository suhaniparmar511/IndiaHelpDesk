"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, ExternalLink, Search } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { SCHEME_AUDIENCES } from "@/data/schemes";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePublicSchemes } from "@/hooks/usePublicContent";
import type { SchemeAudience } from "@/types";

export function SchemesDirectoryClient() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState<SchemeAudience | "all">("all");
  const [stateFilter, setStateFilter] = useState("all");

  const schemesQuery = usePublicSchemes({
    lang: language,
    limit: 50,
    q: query.trim() || undefined,
    audience: audience !== "all" ? audience : undefined,
    state: stateFilter !== "all" ? stateFilter : undefined,
  });

  const filtered = schemesQuery.data?.items ?? [];

  return (
    <>
      <Breadcrumbs items={[{ label: t("schemes.title") }]} />

      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="font-heading text-3xl font-bold text-[#292329]">
            {t("schemes.title")}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71] sm:text-base">
            {t("schemes.subtitle")}
          </p>
        </div>
        <Link href="/eligibility">
          <Button variant="secondary">{t("schemes.checkEligibilityBtn")}</Button>
        </Link>
      </div>

      <div className="mb-8">
        <DisclaimerBanner compact />
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("schemes.searchPlaceholder")}
                aria-label={t("schemes.searchPlaceholder")}
                className="h-10 w-full rounded-lg border border-[#EADFE3] bg-white pl-10 pr-4 text-sm text-[#292329]"
              />
            </div>

            <select
              aria-label={t("schemes.allCentralGujarat")}
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="h-10 rounded-lg border border-[#EADFE3] bg-white px-3 text-sm text-[#292329]"
            >
              <option value="all">{t("schemes.allCentralGujarat")}</option>
              <option value="All India">{t("schemes.centralAllIndia")}</option>
              <option value="Gujarat">{t("schemes.gujaratState")}</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAudience("all")}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                audience === "all"
                  ? "border-[#643143] bg-[#643143] text-white"
                  : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
              }`}
            >
              {t("schemes.allBeneficiaries")}
            </button>
            {SCHEME_AUDIENCES.map((aud) => (
              <button
                key={aud}
                type="button"
                onClick={() => setAudience(aud)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  audience === aud
                    ? "border-[#643143] bg-[#643143] text-white"
                    : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
                }`}
              >
                {t(`schemes.audiences.${aud}`)}
              </button>
            ))}
          </div>
        </div>

        {schemesQuery.isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="h-72 animate-pulse p-6">
                <div className="flex gap-2">
                  <div className="h-5 w-20 rounded-full bg-[#F8F5F6]" />
                  <div className="h-5 w-28 rounded-full bg-[#F8F5F6]" />
                </div>
                <div className="mt-4 h-6 w-3/4 rounded bg-[#F8F5F6]" />
                <div className="mt-3 h-4 w-full rounded bg-[#F8F5F6]" />
                <div className="mt-2 h-4 w-5/6 rounded bg-[#F8F5F6]" />
                <div className="mt-5 h-16 w-full rounded-xl bg-[#F8F5F6]" />
                <div className="mt-6 h-10 w-full rounded-lg bg-[#F8F5F6]" />
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="space-y-4">
            <IllustrationSlot
              name="government-schemes"
              title={t("schemes.noResultsTitle")}
              caption={t("schemes.noResultsCaption")}
            />
            <div className="text-center">
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery("");
                  setAudience("all");
                  setStateFilter("all");
                }}
              >
                {t("schemes.resetFilters")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((scheme) => (
              <Card
                key={scheme.slug}
                hover
                className="flex h-full flex-col justify-between rounded-2xl border border-[#EADFE3] bg-white p-6 transition-all duration-200 hover:border-[#643143]/40 hover:shadow-md"
              >
                <div className="flex flex-col">
                  {/* Top section: badges */}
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
                  </div>

                  {/* Main content */}
                  <h2 className="mt-3.5 line-clamp-2 font-heading text-lg font-bold leading-snug text-[#292329]">
                    {scheme.title}
                  </h2>

                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#766B71]">
                    {scheme.shortBenefit}
                  </p>

                  {scheme.ministry && (
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-[#766B71]">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                      <span className="line-clamp-1">{scheme.ministry}</span>
                    </div>
                  )}

                  {/* Eligibility preview */}
                  {scheme.eligibilityPreview && (
                    <div className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#643143]">
                        {t("schemes.eligibilityPreview")}
                      </p>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#292329]">
                        {scheme.eligibilityPreview}
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom section */}
                <div className="mt-5 flex flex-col gap-3 border-t border-[#EADFE3] pt-4">
                  <Link
                    href={`/schemes/${scheme.slug}`}
                    className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#643143] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#643546] active:bg-[#522837] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#643143]/40 focus-visible:ring-offset-2"
                  >
                    {t("common.viewDetails")}
                  </Link>

                  {scheme.officialUrl && scheme.officialPortalName && (
                    <a
                      href={scheme.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#766B71] transition-colors hover:text-[#643143]"
                    >
                      <span className="truncate">{scheme.officialPortalName}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
