"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Filter,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  usePublicCategories,
  usePublicGeography,
  usePublicServices,
} from "@/hooks/usePublicContent";
import type { LanguageCode } from "@/types";

const PAGE_SIZE = 6;

function FilterControls({
  selectedCategory,
  selectedGovLevel,
  selectedState,
  selectedLanguage,
  onSelectCategory,
  onSelectGovLevel,
  onSelectState,
  onSelectLanguage,
}: {
  selectedCategory: string;
  selectedGovLevel: string;
  selectedState: string;
  selectedLanguage: LanguageCode | "all";
  onSelectCategory: (cat: string) => void;
  onSelectGovLevel: (level: string) => void;
  onSelectState: (state: string) => void;
  onSelectLanguage: (lang: LanguageCode | "all") => void;
}) {
  const { language, t } = useLanguage();
  const { data: localizedCategories = [] } = usePublicCategories(language);
  const { data: regions = [] } = usePublicGeography();
  const statesList = regions.filter((r) => r.type === "state");
  const utsList = regions.filter((r) => r.type === "ut");

  return (
    <div className="space-y-6">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-[#766B71]">
          {t("services.categoryLabel")}
        </label>
        <div className="mt-2.5 space-y-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#643143] font-medium text-white"
                : "text-[#292329] hover:bg-[#F8F5F6]"
            }`}
          >
            {t("services.allCategories")}
          </button>
          {localizedCategories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-[#643143] font-medium text-white"
                  : "text-[#292329] hover:bg-[#F8F5F6]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="gov-level-filter"
          className="text-xs font-semibold uppercase tracking-wider text-[#766B71]"
        >
          Government Level
        </label>
        <select
          id="gov-level-filter"
          value={selectedGovLevel}
          onChange={(e) => onSelectGovLevel(e.target.value)}
          className="mt-2 h-10 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm text-[#292329]"
        >
          <option value="all">All Government Levels</option>
          <option value="central">Central Government</option>
          <option value="state">State Government</option>
          <option value="ut">Union Territory</option>
          <option value="district">District Administration</option>
          <option value="local">Local / Municipal Body</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="state-filter"
          className="text-xs font-semibold uppercase tracking-wider text-[#766B71]"
        >
          {t("services.stateScope")}
        </label>
        <select
          id="state-filter"
          value={selectedState}
          onChange={(e) => onSelectState(e.target.value)}
          className="mt-2 h-10 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm text-[#292329]"
        >
          <option value="all">{t("services.allCentralStates")}</option>
          <option value="All India">{t("services.allIndiaCentral")}</option>
          {statesList.length > 0 && (
            <optgroup label="28 States">
              {statesList.map((st) => (
                <option key={st.slug} value={st.name}>
                  {st.name}
                </option>
              ))}
            </optgroup>
          )}
          {utsList.length > 0 && (
            <optgroup label="8 Union Territories">
              {utsList.map((ut) => (
                <option key={ut.slug} value={ut.name}>
                  {ut.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>

      <div>
        <label
          htmlFor="lang-filter"
          className="text-xs font-semibold uppercase tracking-wider text-[#766B71]"
        >
          {t("services.guideLanguage")}
        </label>
        <select
          id="lang-filter"
          value={selectedLanguage}
          onChange={(e) =>
            onSelectLanguage(e.target.value as LanguageCode | "all")
          }
          className="mt-2 h-10 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm text-[#292329]"
        >
          <option value="all">{t("services.allLanguages")}</option>
          <option value="en">English</option>
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="gu">ગુજરાતી (Gujarati)</option>
          <option value="mr">मराठी (Marathi)</option>
        </select>
      </div>
    </div>
  );
}

export function ServicesDirectoryClient() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedGovLevel, setSelectedGovLevel] = useState("all");
  const [selectedState, setSelectedState] = useState("all");
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode | "all">("all");
  const [sortBy, setSortBy] = useState<"popular" | "az">("popular");
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const servicesQuery = usePublicServices({
    lang: language,
    page,
    limit: PAGE_SIZE,
    q: query.trim() || undefined,
    category: selectedCategory !== "all" ? selectedCategory : undefined,
    governmentLevel: selectedGovLevel !== "all" ? selectedGovLevel : undefined,
    state: selectedState !== "all" ? selectedState : undefined,
    includeCentral:
      selectedState !== "all" && selectedState !== "All India"
        ? "true"
        : undefined,
    sort: sortBy === "az" ? "title_asc" : "featured",
  });

  const paginated = servicesQuery.data?.items ?? [];
  const pagination = servicesQuery.data?.pagination ?? {
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  };
  const totalPages = Math.max(1, pagination.totalPages);
  const currentPage = Math.min(page, totalPages);

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setSelectedGovLevel("all");
    setSelectedState("all");
    setSelectedLanguage("all");
    setSortBy("popular");
    setPage(1);
  };

  return (
    <>
      <Breadcrumbs items={[{ label: t("nav.services") }]} />

      <div className="mb-8 max-w-2xl">
        <h1 className="font-heading text-3xl font-bold text-[#292329]">
          {t("services.title")}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#766B71] sm:text-base">
          {t("services.subtitle")}
        </p>
      </div>

      <div className="mb-8">
        <DisclaimerBanner compact />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block lg:sticky lg:top-24">
          <Card className="flex max-h-[calc(100vh-7.5rem)] flex-col overflow-hidden p-0">
            <div className="flex shrink-0 items-center gap-2 border-b border-[#EADFE3] bg-white px-5 py-4 font-heading text-sm font-semibold text-[#292329]">
              <Filter className="h-4 w-4 text-[#643143]" />
              {t("services.filterTitle")}
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              <FilterControls
                selectedCategory={selectedCategory}
                selectedGovLevel={selectedGovLevel}
                selectedState={selectedState}
                selectedLanguage={selectedLanguage}
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                onSelectGovLevel={(level) => {
                  setSelectedGovLevel(level);
                  setPage(1);
                }}
                onSelectState={(state) => {
                  setSelectedState(state);
                  setPage(1);
                }}
                onSelectLanguage={(lang) => {
                  setSelectedLanguage(lang);
                  setPage(1);
                }}
              />
            </div>

            <div className="shrink-0 border-t border-[#EADFE3] bg-white px-5 py-3">
              <Button
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="w-full"
              >
                {t("services.resetFilters")}
              </Button>
            </div>
          </Card>
        </aside>

        <div className="lg:col-span-9">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={t("services.searchPlaceholder")}
                aria-label={t("services.searchPlaceholder")}
                className="h-10 w-full rounded-lg border border-[#EADFE3] bg-white pl-10 pr-4 text-sm text-[#292329] placeholder:text-[#766B71]"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label={t("services.sortPopular")}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "popular" | "az")}
                className="h-10 rounded-lg border border-[#EADFE3] bg-white px-3 text-sm text-[#292329]"
              >
                <option value="popular">{t("services.sortPopular")}</option>
                <option value="az">{t("services.sortAZ")}</option>
              </select>

              <Button
                variant="outline"
                size="md"
                onClick={() => setMobileFilterOpen((v) => !v)}
                className="lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {t("services.filtersBtn")}
              </Button>
            </div>
          </div>

          {mobileFilterOpen && (
            <Card className="mt-4 flex max-h-[70vh] flex-col overflow-hidden p-0 lg:hidden">
              <div className="flex shrink-0 items-center justify-between border-b border-[#EADFE3] px-5 py-3.5">
                <span className="font-heading text-sm font-semibold">
                  {t("services.filtersBtn")}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label={t("nav.closeMenu")}
                  className="rounded-lg p-1 text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
                <FilterControls
                  selectedCategory={selectedCategory}
                  selectedGovLevel={selectedGovLevel}
                  selectedState={selectedState}
                  selectedLanguage={selectedLanguage}
                  onSelectCategory={(cat) => {
                    setSelectedCategory(cat);
                    setPage(1);
                  }}
                  onSelectGovLevel={(level) => {
                    setSelectedGovLevel(level);
                    setPage(1);
                  }}
                  onSelectState={(state) => {
                    setSelectedState(state);
                    setPage(1);
                  }}
                  onSelectLanguage={(lang) => {
                    setSelectedLanguage(lang);
                    setPage(1);
                  }}
                />
              </div>
              <div className="shrink-0 border-t border-[#EADFE3] bg-white px-5 py-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="w-full"
                >
                  {t("services.resetFilters")}
                </Button>
              </div>
            </Card>
          )}

          <div className="mt-4 flex items-center justify-between text-xs text-[#766B71]">
            <span>
              {t("services.showingCount", {
                shown: paginated.length,
                total: pagination.total,
              })}
            </span>
          </div>

          {servicesQuery.isLoading ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="h-48 animate-pulse p-5">
                  <div className="h-5 w-32 rounded bg-[#F8F5F6]" />
                </Card>
              ))}
            </div>
          ) : paginated.length === 0 ? (
            <div className="mt-6">
              <IllustrationSlot
                name="search-services"
                title={t("services.noResultsTitle")}
                caption={t("services.noResultsCaption")}
              />
              <div className="mt-4 text-center">
                <Button variant="secondary" onClick={resetFilters}>
                  {t("services.clearFilters")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {paginated.map((service) => (
                <Card
                  key={service.slug}
                  hover
                  className="flex h-full flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default">{service.categoryName}</Badge>
                      <Badge variant="neutral">{service.state}</Badge>
                      {service.verificationStatus === "Verified Reference" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {t("serviceDetail.verifiedBadge")}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 line-clamp-2 font-heading text-lg font-semibold text-[#292329]">
                      {service.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-[#766B71]">
                      {service.shortDescription}
                    </p>
                    {service.department && (
                      <p className="mt-3 line-clamp-1 text-xs text-[#766B71]">
                        {t("services.deptPrefix")} {service.department}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 space-y-2.5 border-t border-[#EADFE3] pt-4">
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#643143] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#643546] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#643143] active:bg-[#522837]"
                    >
                      {t("common.viewGuide")}
                    </Link>
                    {service.officialUrl && (
                      <a
                        href={service.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1 text-xs font-medium text-[#766B71] hover:text-[#643143]"
                      >
                        {t("common.officialPortal")}{" "}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {t("common.previous")}
              </Button>
              <span className="px-3 text-xs font-medium text-[#766B71]">
                {t("services.pageOf", {
                  current: currentPage,
                  total: totalPages,
                })}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                {t("common.next")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
