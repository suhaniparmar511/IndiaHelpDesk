"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePublicSearch } from "@/hooks/usePublicContent";

export function SearchResultsClient() {
  const { language, t } = useLanguage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);

  const activeQuery = (searchParams.get("q") || "").trim();
  const searchQuery = usePublicSearch(activeQuery, language);
  const matchingServices = searchQuery.data?.services ?? [];
  const matchingSchemes = searchQuery.data?.schemes ?? [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search"
    );
  };

  const total = matchingServices.length + matchingSchemes.length;

  return (
    <>
      <Breadcrumbs items={[{ label: t("search.breadcrumb") }]} />
      <h1 className="mb-6 font-heading text-3xl font-bold text-[#292329]">
        {t("search.title")}
      </h1>

      <div className="space-y-8">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-4 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              aria-label={t("search.placeholder")}
              className="h-11 w-full rounded-lg border border-[#EADFE3] bg-white pl-10 pr-4 text-sm text-[#292329]"
            />
          </div>
          <Button type="submit" size="md">
            {t("common.search")}
          </Button>
        </form>

        <p className="text-sm text-[#766B71]">
          {activeQuery
            ? t("search.foundResults", {
                count: total,
                query: searchParams.get("q") || "",
              })
            : t("search.showingAll", { count: total })}
        </p>

        {total === 0 ? (
          <div className="space-y-4">
            <IllustrationSlot
              name="search-services"
              title={t("search.emptyTitle")}
              caption={t("search.emptyCaption")}
            />
            <div className="flex justify-center gap-3">
              <Link href="/services">
                <Button variant="secondary">{t("search.browseAll")}</Button>
              </Link>
              <Link href="/assistant">
                <Button variant="outline">{t("search.askAssistant")}</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {matchingServices.length > 0 && (
              <section>
                <h2 className="font-heading text-xl font-bold text-[#292329]">
                  {t("search.servicesHeading", {
                    count: matchingServices.length,
                  })}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {matchingServices.map((service) => (
                    <Card
                      key={service.slug}
                      hover
                      className="flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="default">{service.categoryName}</Badge>
                          <Badge variant="neutral">{service.state}</Badge>
                        </div>
                        <h3 className="mt-3 font-heading text-base font-semibold text-[#292329]">
                          {service.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#766B71]">
                          {service.shortDescription}
                        </p>
                      </div>
                      <Link
                        href={`/services/${service.slug}`}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#643143] hover:underline"
                      >
                        {t("search.openGuide")}{" "}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {matchingSchemes.length > 0 && (
              <section>
                <h2 className="font-heading text-xl font-bold text-[#292329]">
                  {t("search.schemesHeading", {
                    count: matchingSchemes.length,
                  })}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {matchingSchemes.map((scheme) => (
                    <Card
                      key={scheme.slug}
                      hover
                      className="flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="burgundy">
                            {t(`schemes.audiences.${scheme.audience}`)}
                          </Badge>
                          <Badge variant="neutral">{scheme.state}</Badge>
                        </div>
                        <h3 className="mt-3 font-heading text-base font-semibold text-[#292329]">
                          {scheme.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#766B71]">
                          {scheme.shortBenefit}
                        </p>
                      </div>
                      <Link
                        href={`/schemes/${scheme.slug}`}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#643143] hover:underline"
                      >
                        {t("search.viewSchemeDetails")}{" "}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </>
  );
}
