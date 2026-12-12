"use client";

import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { useLanguage } from "@/contexts/LanguageContext";

export function LegalContentClient({
  type,
}: {
  type: "privacy" | "terms" | "disclaimer";
}) {
  const { t } = useLanguage();

  if (type === "disclaimer") {
    return (
      <>
        <Breadcrumbs items={[{ label: t("disclaimerPage.title") }]} />
        <h1 className="font-heading text-3xl font-bold text-[#292329]">
          {t("disclaimerPage.title")}
        </h1>
        <div className="mt-6">
          <DisclaimerBanner />
        </div>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#766B71]">
          <p>{t("disclaimerPage.p1")}</p>
          <p>{t("disclaimerPage.p2")}</p>
          <p>{t("disclaimerPage.p3")}</p>
        </div>
      </>
    );
  }

  const ns = type === "privacy" ? "privacy" : "terms";

  return (
    <>
      <Breadcrumbs items={[{ label: t(`${ns}.title`) }]} />
      <h1 className="font-heading text-3xl font-bold text-[#292329]">
        {t(`${ns}.title`)}
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#766B71]">
        <p>{t(`${ns}.intro`)}</p>
        <h2 className="font-heading text-lg font-semibold text-[#292329]">
          {t(`${ns}.h1`)}
        </h2>
        <p>{t(`${ns}.p1`)}</p>
        <h2 className="font-heading text-lg font-semibold text-[#292329]">
          {t(`${ns}.h2`)}
        </h2>
        <p>{t(`${ns}.p2`)}</p>
      </div>
    </>
  );
}
