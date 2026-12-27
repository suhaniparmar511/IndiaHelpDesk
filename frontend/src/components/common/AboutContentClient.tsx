"use client";

import Link from "next/link";
import {
  BookOpenCheck,
  Compass,
  ExternalLink,
  FileCheck2,
  Globe2,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { useLanguage } from "@/contexts/LanguageContext";

export function AboutContentClient() {
  const { t } = useLanguage();

  const processSteps = [
    {
      number: 1,
      icon: Search,
      title: t("nav.services"),
    },
    {
      number: 2,
      icon: FileCheck2,
      title: t("serviceDetail.requiredDocs"),
    },
    {
      number: 3,
      icon: Compass,
      title: t("serviceDetail.steps"),
    },
    {
      number: 4,
      icon: ExternalLink,
      title: t("serviceDetail.visitOfficialPortal"),
    },
  ];

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("footer.aboutUs") }]} />

      {/* Hero Section */}
      <div className="overflow-hidden rounded-2xl border border-[#EADFE3] bg-white shadow-xs">
        <div className="h-1.5 w-full bg-[#643143]" aria-hidden="true" />
        <div className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F5F6] px-3 py-1 text-xs font-semibold text-[#643143] border border-[#EADFE3]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t("footer.aboutUs")}
            </span>
            <h1 className="mt-4 font-heading text-3xl font-bold leading-tight text-[#292329] sm:text-4xl">
              {t("about.title")}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#766B71] sm:text-base">
              {t("about.intro")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/services">
                <Button className="bg-[#643143] text-white hover:bg-[#643546] active:bg-[#522837]">
                  {t("nav.services")}
                </Button>
              </Link>
              <Link href="/schemes">
                <Button variant="outline">{t("nav.schemes")}</Button>
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <IllustrationSlot
              name="application-guide"
              title={t("about.illustrationTitle")}
              caption={t("about.illustrationCaption")}
            />
          </div>
        </div>
      </div>

      {/* Mission & Core Pillars */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs transition-all hover:border-[#643143]/40">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-[#292329]">
            {t("about.card1Title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
            {t("about.card1Desc")}
          </p>
        </Card>

        <Card className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs transition-all hover:border-[#643143]/40">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
            <Globe2 className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-[#292329]">
            {t("about.card2Title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
            {t("about.card2Desc")}
          </p>
        </Card>

        <Card className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs transition-all hover:border-[#643143]/40">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
            <BookOpenCheck className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-[#292329]">
            {t("about.card3Title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
            {t("about.card3Desc")}
          </p>
        </Card>
      </div>

      {/* 4-Step Visual Process */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {processSteps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6]/70 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#643143] text-xs font-bold text-white">
                  {step.number}
                </span>
                <Icon className="h-4.5 w-4.5 text-[#643143]" />
              </div>
              <p className="mt-3 font-heading text-sm font-semibold text-[#292329]">
                {step.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* Independence & Transparency */}
      <DisclaimerBanner />

      {/* Final CTA */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#292329]">
            {t("about.noticeTitle")}
          </h2>
          <p className="mt-1 text-sm text-[#766B71]">
            {t("about.noticePrefix")}{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#643143] underline"
            >
              {t("about.noticeLink")}
            </Link>
            .
          </p>
        </div>
        <Link href="/contact" className="shrink-0">
          <Button variant="outline">{t("footer.contactFeedback")}</Button>
        </Link>
      </div>
    </div>
  );
}
