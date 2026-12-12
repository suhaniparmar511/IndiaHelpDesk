"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Badge } from "@/components/common/Badge";
import { Card } from "@/components/common/Card";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  usePublicCategories,
  usePublicSchemes,
  usePublicServices,
} from "@/hooks/usePublicContent";

export function CategoryDetailClient({
  slug,
}: {
  slug: string;
}) {
  const { language, t } = useLanguage();
  const { data: categories = [], isLoading: catLoading } =
    usePublicCategories(language);
  const servicesQuery = usePublicServices({
    category: slug,
    lang: language,
    limit: 50,
  });
  const schemesQuery = usePublicSchemes({
    lang: language,
    limit: 50,
  });

  const category = categories.find((c) => c.slug === slug) ?? {
    slug,
    name: slug.replace(/-/g, " "),
    description: "",
    iconName: "Folder",
    serviceCountLabel: "",
  };
  const matchingServices = servicesQuery.data?.items ?? [];
  const totalSchemesCount = schemesQuery.data?.pagination.total ?? 0;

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
        <Badge variant="burgundy">{t("categories.badge")}</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold text-[#292329]">
          {category.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#766B71] sm:text-base">
          {category.description}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/categories/${cat.slug}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              cat.slug === category.slug
                ? "border-[#643143] bg-[#643143] text-white"
                : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="font-heading text-xl font-bold text-[#292329]">
          {t("categories.servicesIn", { name: category.name })}
        </h2>

        {matchingServices.length === 0 ? (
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
          </Card>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matchingServices.map((service) => (
              <Card
                key={service.slug}
                hover
                className="flex flex-col justify-between p-5"
              >
                <div>
                  <Badge variant="neutral">{service.state}</Badge>
                  <h3 className="mt-3 font-heading text-lg font-semibold text-[#292329]">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#766B71]">
                    {service.shortDescription}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#EADFE3] pt-4">
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#643143] hover:underline"
                  >
                    {t("common.viewGuide")}{" "}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={service.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#766B71] hover:text-[#643143]"
                  >
                    {t("common.officialPortal")}{" "}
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
