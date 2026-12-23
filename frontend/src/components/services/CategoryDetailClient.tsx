"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building,
  CheckCircle2,
  ExternalLink,
  Search,
  ShieldAlert,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  usePublicCategories,
  usePublicGeography,
  usePublicSchemes,
  usePublicServices,
} from "@/hooks/usePublicContent";

const PAGE_SIZE = 9;

const GOV_LEVEL_LABEL_KEYS: Record<string, string> = {
  central: "categoryDetail.centralGov",
  state: "categoryDetail.stateGov",
  ut: "categoryDetail.utGov",
  district: "categoryDetail.districtGov",
  local: "categoryDetail.localGov",
};

export function CategoryDetailClient({ slug }: { slug: string }) {
  const { language, t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [selectedGovLevel, setSelectedGovLevel] = useState("all");
  const [selectedState, setSelectedState] = useState("all");
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "title_asc">("featured");
  const [page, setPage] = useState(1);

  const { data: categories = [], isLoading: catLoading } =
    usePublicCategories(language);
  const { data: regions = [] } = usePublicGeography();

  const servicesQuery = usePublicServices({
    category: slug,
    lang: language,
    page,
    limit: PAGE_SIZE,
    q: searchQuery.trim() || undefined,
    subcategory:
      selectedSubcategory !== "all" ? selectedSubcategory : undefined,
    governmentLevel:
      selectedGovLevel !== "all" ? selectedGovLevel : undefined,
    state: selectedState !== "all" ? selectedState : undefined,
    district: selectedDistrict !== "all" ? selectedDistrict : undefined,
    includeCentral:
      selectedState !== "all" && selectedState !== "All India"
        ? "true"
        : undefined,
    sort: sortBy,
  });

  const schemesQuery = usePublicSchemes({
    lang: language,
    limit: 20,
  });

  const category = categories.find((c) => c.slug === slug) ?? {
    slug,
    name: slug.replace(/-/g, " "),
    description: "",
    iconName: "Landmark",
    serviceCount: 0,
    serviceCountLabel: "0 services",
    subcategories: [],
  };

  const matchingServices = servicesQuery.data?.items ?? [];
  const pagination = servicesQuery.data?.pagination ?? {
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  };
  const totalSchemesCount = schemesQuery.data?.pagination.total ?? 0;

  const selectedRegionObj = regions.find((r) => r.name === selectedState);
  const availableDistricts = selectedRegionObj?.districts ?? [];
  const statesList = regions.filter((r) => r.type === "state");
  const utsList = regions.filter((r) => r.type === "ut");

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedSubcategory("all");
    setSelectedGovLevel("all");
    setSelectedState("all");
    setSelectedDistrict("all");
    setSortBy("featured");
    setPage(1);
  };

  if (catLoading && categories.length === 0) {
    return (
      <Card className="h-48 animate-pulse p-8">
        <div className="h-6 w-48 rounded bg-[#F8F5F6]" />
      </Card>
    );
  }

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t("nav.services"), href: "/services" },
          { label: category.name },
        ]}
      />

      <div className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="burgundy">{t("categories.badge")}</Badge>
          <Badge variant="neutral">
            {t("categoryDetail.publishedCount", {
              count: category.serviceCount ?? 0,
            })}
          </Badge>
        </div>
        <h1 className="mt-3 font-heading text-3xl font-bold text-[#292329]">
          {category.name}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#766B71] sm:text-base">
          {category.description}
        </p>
      </div>

      {/* Category Switcher Pills */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/services/category/${cat.slug}`}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              cat.slug === category.slug
                ? "border-[#643143] bg-[#643143] text-white"
                : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Subcategory Pills */}
      {category.subcategories && category.subcategories.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#766B71]">
            {t("categoryDetail.subcategories")}
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedSubcategory("all");
              setPage(1);
            }}
            className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              selectedSubcategory === "all"
                ? "border-[#643143] bg-[#643143]/10 text-[#643143]"
                : "border-[#EADFE3] bg-white text-[#766B71] hover:text-[#292329]"
            }`}
          >
            {t("categoryDetail.all")}
          </button>
          {category.subcategories.map((sub) => (
            <button
              key={sub.slug}
              type="button"
              onClick={() => {
                setSelectedSubcategory(sub.slug);
                setPage(1);
              }}
              className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selectedSubcategory === sub.slug
                  ? "border-[#643143] bg-[#643143]/10 text-[#643143]"
                  : "border-[#EADFE3] bg-white text-[#766B71] hover:text-[#292329]"
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>
      )}

      {/* Search & Geographical / Level Filters */}
      <div className="mt-6 grid gap-3 rounded-2xl border border-[#EADFE3] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder={t("categoryDetail.searchWithin", {
              name: category.name,
            })}
            aria-label={t("categoryDetail.searchWithin", {
              name: category.name,
            })}
            className="h-10 w-full rounded-lg border border-[#EADFE3] bg-[#F8F5F6] pl-9 pr-3 text-sm text-[#292329] placeholder:text-[#766B71] focus:border-[#643143] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label={t("categoryDetail.allGovLevels")}
          value={selectedGovLevel}
          onChange={(e) => {
            setSelectedGovLevel(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-[#EADFE3] bg-white px-3 text-xs font-medium text-[#292329]"
        >
          <option value="all">{t("categoryDetail.allGovLevels")}</option>
          <option value="central">{t("categoryDetail.centralGov")}</option>
          <option value="state">{t("categoryDetail.stateGov")}</option>
          <option value="ut">{t("categoryDetail.utGov")}</option>
          <option value="district">{t("categoryDetail.districtGov")}</option>
          <option value="local">{t("categoryDetail.localGov")}</option>
        </select>

        <select
          aria-label={t("categoryDetail.allIndiaStatesUts")}
          value={selectedState}
          onChange={(e) => {
            setSelectedState(e.target.value);
            setSelectedDistrict("all");
            setPage(1);
          }}
          className="h-10 rounded-lg border border-[#EADFE3] bg-white px-3 text-xs font-medium text-[#292329]"
        >
          <option value="all">{t("categoryDetail.allIndiaStatesUts")}</option>
          <option value="All India">
            {t("categoryDetail.centralAllIndiaOnly")}
          </option>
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

        <div className="flex gap-2">
          {availableDistricts.length > 0 ? (
            <select
              aria-label="Filter by District"
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setPage(1);
              }}
              className="h-10 flex-1 rounded-lg border border-[#EADFE3] bg-white px-3 text-xs font-medium text-[#292329]"
            >
              <option value="all">{t("categoryDetail.allDistricts")}</option>
              {availableDistricts.map((d) => (
                <option key={d.slug} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          ) : (
            <select
              aria-label={t("categoryDetail.sortFeatured")}
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "title_asc")
              }
              className="h-10 flex-1 rounded-lg border border-[#EADFE3] bg-white px-3 text-xs font-medium text-[#292329]"
            >
              <option value="featured">{t("categoryDetail.sortFeatured")}</option>
              <option value="title_asc">{t("categoryDetail.sortAZ")}</option>
            </select>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-xl font-bold text-[#292329]">
          {t("categories.servicesIn", { name: category.name })}
        </h2>
        <span className="text-xs text-[#766B71]">
          {t("categoryDetail.showingOf", {
            shown: matchingServices.length,
            total: pagination.total,
          })}
        </span>
      </div>

      {servicesQuery.isLoading ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="h-52 animate-pulse p-5">
              <div className="h-5 w-32 rounded bg-[#F8F5F6]" />
            </Card>
          ))}
        </div>
      ) : matchingServices.length === 0 ? (
        <Card className="mt-4 bg-[#F8F5F6] p-6">
          <p className="text-sm text-[#766B71]">
            {t("categories.emptyPrefix")}{" "}
            <strong>{category.name}</strong> {t("categories.emptyMid")}{" "}
            <Link
              href="/schemes"
              className="font-medium text-[#643143] underline"
            >
              {t("schemes.title")} ({totalSchemesCount})
            </Link>{" "}
            {t("categories.emptyOr")}{" "}
            <Link
              href="/assistant"
              className="font-medium text-[#643143] underline"
            >
              {t("nav.assistant")}
            </Link>
            .
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            className="mt-4"
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matchingServices.map((service) => (
              <Card
                key={service.slug}
                hover
                className="flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="default">
                      {t(
                        GOV_LEVEL_LABEL_KEYS[
                          service.governmentLevel || service.level
                        ] || "categoryDetail.centralGov"
                      )}
                    </Badge>
                    <Badge variant="neutral">
                      {service.district
                        ? `${service.district}, ${service.state}`
                        : service.state}
                    </Badge>
                    {service.verificationStatus === "Verified Reference" ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" />
                        {t("categoryDetail.verified")}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">
                        <ShieldAlert className="h-3 w-3" />
                        {t("categoryDetail.pendingReview")}
                      </Badge>
                    )}
                  </div>

                  <h3 className="mt-3 font-heading text-lg font-semibold text-[#292329]">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[#766B71]">
                    {service.shortDescription}
                  </p>
                  {service.department && (
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#766B71]">
                      <Building className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                      <span className="line-clamp-1">{service.department}</span>
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EADFE3] pt-4">
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#643143] hover:underline"
                  >
                    {t("common.viewDetails")}{" "}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {service.officialUrl && (
                    <a
                      href={service.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#766B71] hover:text-[#643143]"
                    >
                      {t("common.officialPortal")}{" "}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {t("common.previous")}
              </Button>
              <span className="px-3 text-xs font-medium text-[#766B71]">
                Page {page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
              >
                {t("common.next")}
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
