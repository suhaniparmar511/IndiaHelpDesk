"use client";

import Link from "next/link";
import { BookOpenCheck, Globe2, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { useLanguage } from "@/contexts/LanguageContext";

export function AboutContentClient() {
  const { t } = useLanguage();

  return (
    <>
      <Breadcrumbs items={[{ label: t("footer.aboutUs") }]} />

      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="font-heading text-3xl font-bold text-[#292329] sm:text-4xl">
            {t("about.title")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#766B71]">
            {t("about.intro")}
          </p>
        </div>
        <div className="lg:col-span-5">
          <IllustrationSlot
            name="application-guide"
            title={t("about.illustrationTitle")}
            caption={t("about.illustrationCaption")}
          />
        </div>
      </div>

      <div className="mt-8">
        <DisclaimerBanner />
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <ShieldCheck className="h-6 w-6 text-[#643143]" />
          <h2 className="mt-4 font-heading text-lg font-semibold text-[#292329]">
            {t("about.card1Title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
            {t("about.card1Desc")}
          </p>
        </Card>

        <Card className="p-6">
          <Globe2 className="h-6 w-6 text-[#643143]" />
          <h2 className="mt-4 font-heading text-lg font-semibold text-[#292329]">
            {t("about.card2Title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
            {t("about.card2Desc")}
          </p>
        </Card>

        <Card className="p-6">
          <BookOpenCheck className="h-6 w-6 text-[#643143]" />
          <h2 className="mt-4 font-heading text-lg font-semibold text-[#292329]">
            {t("about.card3Title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
            {t("about.card3Desc")}
          </p>
        </Card>
      </div>

      <div className="mt-10 rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6">
        <h2 className="font-heading text-lg font-semibold text-[#292329]">
          {t("about.noticeTitle")}
        </h2>
        <p className="mt-1.5 text-sm text-[#766B71]">
          {t("about.noticePrefix")}{" "}
          <Link
            href="/contact"
            className="font-medium text-[#643143] underline"
          >
            {t("about.noticeLink")}
          </Link>
          .
        </p>
      </div>
    </>
  );
}
