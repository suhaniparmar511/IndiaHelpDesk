"use client";

import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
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
        <Card className="h-72 animate-pulse p-8">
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
          Scheme not found
        </h1>
        <p className="mt-2 text-sm text-[#766B71]">
          This scheme may have been unpublished or moved.
        </p>
        <div className="mt-5">
          <Link href="/schemes">
            <Button size="sm">Browse All Schemes</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const related = (featuredQuery.data ?? [])
    .filter((s) => s.slug !== scheme.slug)
    .slice(0, 3);

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t("nav.schemes"), href: "/schemes" },
          { label: scheme.title },
        ]}
      />

      <div className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6 sm:p-8">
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
            <Badge variant="success">
              <ShieldCheck className="h-3 w-3" />
              {t("serviceDetail.verifiedReference")}
            </Badge>
          </div>
          <BookmarkButton
            itemType="scheme"
            itemSlug={scheme.slug}
            itemTitle={scheme.title}
          />
        </div>

        <h1 className="mt-4 font-heading text-3xl font-bold text-[#292329]">
          {scheme.title}
        </h1>
        <p className="mt-2 max-w-3xl text-base text-[#766B71]">
          {scheme.shortBenefit}
        </p>
        <p className="mt-3 text-xs text-[#766B71]">
          {t("schemes.ministryPrefix")} {scheme.ministry} ·{" "}
          {t("serviceDetail.lastVerified")} {scheme.lastVerifiedDate}
        </p>
      </div>

      <div className="mt-6">
        <DisclaimerBanner compact />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section>
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("schemes.overview")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#766B71] sm:text-base">
              {scheme.overview}
            </p>
          </section>

          <section className="border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("schemes.keyBenefits")}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#766B71]">
              {scheme.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>

          <section className="border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("schemes.eligibilityCriteria")}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#766B71]">
              {scheme.eligibilityCriteria.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>

          <section className="border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("schemes.requiredDocs")}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#292329]">
              {scheme.requiredDocuments.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>

          <section className="border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("schemes.applicationProcedure")}
            </h2>
            <ol className="mt-3 space-y-3">
              {scheme.applicationProcedure.map((step, index) => (
                <li
                  key={step}
                  className="flex gap-3 rounded-xl border border-[#EADFE3] bg-white p-4 text-sm text-[#292329]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#643143] text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-t border-[#EADFE3] pt-6">
            <h2 className="font-heading text-xl font-bold text-[#292329]">
              {t("schemes.importantDatesSource")}
            </h2>
            <p className="mt-2 text-sm text-[#766B71]">
              {scheme.importantDates}
            </p>
            <p className="mt-2 text-xs text-[#766B71]">
              {t("schemes.officialSourcePrefix")} {scheme.officialPortalName} (
              {scheme.officialUrl})
            </p>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <Card className="bg-[#F8F5F6] p-5">
            <h2 className="font-heading text-base font-semibold text-[#292329]">
              {t("schemes.officialAppLink")}
            </h2>
            <p className="mt-1.5 text-xs text-[#766B71]">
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
              <Button className="w-full">
                {t("schemes.visitOfficialPortal")}
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          </Card>

          <Card className="p-5">
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              {t("schemes.relatedSchemes")}
            </h2>
            <ul className="mt-3 space-y-2.5">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/schemes/${item.slug}`}
                    className="block rounded-lg border border-[#EADFE3] p-3 text-xs font-medium text-[#292329] hover:border-[#643143] hover:text-[#643143]"
                  >
                    {item.title}
                    <span className="mt-0.5 block font-normal text-[#766B71]">
                      {t(`schemes.audiences.${item.audience}`)} · {item.state}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </>
  );
}
