"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Search } from "lucide-react";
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
          <div className="grid gap-5 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="h-56 animate-pulse p-6">
                <div className="h-5 w-40 rounded bg-[#F8F5F6]" />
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
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((scheme) => (
              <Card
                key={scheme.slug}
                hover
                className="flex flex-col justify-between p-6"
              >
                <div>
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
                  <h2 className="mt-3 font-heading text-lg font-bold text-[#292329]">
                    {scheme.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
                    {scheme.shortBenefit}
                  </p>
                  <div className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#643143]">
                      {t("schemes.eligibilityPreview")}
                    </p>
                    <p className="mt-1 text-xs text-[#292329]">
                      {scheme.eligibilityPreview}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EADFE3] pt-4">
                  <Link
                    href={`/schemes/${scheme.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#643143] hover:underline"
                  >
                    {t("common.viewDetails")}{" "}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={scheme.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#766B71] hover:text-[#643143]"
                  >
                    {scheme.officialPortalName}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
