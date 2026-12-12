"use client";

import Link from "next/link";
import { CheckCircle2, ExternalLink, Flag, Globe, ShieldAlert } from "lucide-react";
import { Card } from "@/components/common/Card";
import { LANGUAGE_OPTIONS, useLanguage } from "@/contexts/LanguageContext";

export function LanguagesAndTrustSection() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="p-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
            <Globe className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-bold text-[#292329]">
            {t("home.langTitle")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
            {t("home.langDesc")}
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  language === opt.code
                    ? "border-[#643143] bg-[#643143] text-white"
                    : "border-[#EADFE3] bg-[#F8F5F6] text-[#292329] hover:border-[#643143]"
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-4 border-t border-[#EADFE3] pt-5 text-xs font-medium text-[#643143]">
            <Link href="/eligibility" className="hover:underline">
              {t("home.eligibilityLink")}
            </Link>
            <Link href="/checklist" className="hover:underline">
              {t("home.checklistLink")}
            </Link>
            <Link href="/states" className="hover:underline">
              {t("home.statesLink")}
            </Link>
          </div>
        </Card>

        <Card className="bg-[#F8F5F6] p-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EADFE3] bg-white text-[#643143]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-bold text-[#292329]">
            {t("home.sourceTitle")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
            {t("home.sourceDesc")}
          </p>

          <ul className="mt-5 space-y-3 text-sm text-[#292329]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
              <span>{t("home.sourceBullet1")}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
              <span>{t("home.sourceBullet2")}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
              <span>{t("home.sourceBullet3")}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Flag className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
              <span>
                {t("home.sourceBullet4Prefix")}{" "}
                <Link
                  href="/contact"
                  className="font-medium text-[#643143] underline"
                >
                  {t("home.sourceBullet4Link")}
                </Link>{" "}
                {t("home.sourceBullet4Suffix")}
              </span>
            </li>
          </ul>
        </Card>
      </div>
    </section>
  );
}
