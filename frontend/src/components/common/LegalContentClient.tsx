"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Scale, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { DisclaimerBanner } from "@/components/common/DisclaimerBanner";
import { useLanguage } from "@/contexts/LanguageContext";

interface LegalSection {
  id: string;
  heading: string;
  body: string;
}

export function LegalContentClient({
  type,
}: {
  type: "privacy" | "terms" | "disclaimer";
}) {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState<string>("section-1");

  const sections: LegalSection[] =
    type === "disclaimer"
      ? [
          {
            id: "section-1",
            heading: `1. ${t("disclaimerPage.title")}`,
            body: t("disclaimerPage.p1"),
          },
          {
            id: "section-2",
            heading: `2. ${t("serviceDetail.officialSourceTitle")}`,
            body: t("disclaimerPage.p2"),
          },
          {
            id: "section-3",
            heading: `3. ${t("serviceDetail.verifiedReference")}`,
            body: t("disclaimerPage.p3"),
          },
        ]
      : type === "privacy"
        ? [
            {
              id: "section-1",
              heading: t("privacy.h1"),
              body: t("privacy.p1"),
            },
            {
              id: "section-2",
              heading: t("privacy.h2"),
              body: t("privacy.p2"),
            },
          ]
        : [
            {
              id: "section-1",
              heading: t("terms.h1"),
              body: t("terms.p1"),
            },
            {
              id: "section-2",
              heading: t("terms.h2"),
              body: t("terms.p2"),
            },
          ];

  const pageTitle =
    type === "disclaimer"
      ? t("disclaimerPage.title")
      : t(`${type}.title`);

  const pageIntro =
    type === "disclaimer" ? t("disclaimerPage.p1") : t(`${type}.intro`);

  const HeaderIcon =
    type === "privacy" ? ShieldCheck : type === "terms" ? Scale : AlertCircle;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-140px 0px -60% 0px", threshold: 0.1 }
    );

    for (const sec of sections) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  });

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: pageTitle }]} />

      {/* Shared Legal Header Card */}
      <div className="overflow-hidden rounded-2xl border border-[#EADFE3] bg-white shadow-xs">
        <div className="h-1.5 w-full bg-[#643143]" aria-hidden="true" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] text-[#643143]">
              <HeaderIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="font-heading text-3xl font-bold text-[#292329] sm:text-4xl">
                {pageTitle}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#766B71] sm:text-base">
                {pageIntro}
              </p>
            </div>
          </div>
        </div>
      </div>

      {type === "disclaimer" && <DisclaimerBanner />}

      {/* Two-column Legal Layout with Sticky TOC */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <nav
            aria-label={t("serviceDetail.onThisPage")}
            className="rounded-2xl border border-[#EADFE3] bg-white p-5 shadow-xs"
          >
            <h2 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#766B71]">
              {t("serviceDetail.onThisPage")}
            </h2>
            <ul className="mt-3 space-y-1.5">
              {sections.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      onClick={() => setActiveId(sec.id)}
                      className={`block rounded-lg px-3 py-2 text-xs transition-colors ${
                        isActive
                          ? "bg-[#F8F5F6] font-semibold text-[#643143]"
                          : "font-medium text-[#766B71] hover:bg-[#F8F5F6]/70 hover:text-[#292329]"
                      }`}
                    >
                      {sec.heading}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="space-y-6 lg:col-span-9">
          {sections.map((sec) => (
            <section
              key={sec.id}
              id={sec.id}
              className="scroll-mt-24 rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-7"
            >
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {sec.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#766B71] sm:text-base">
                {sec.body}
              </p>
            </section>
          ))}

          {/* Cross-link footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-5 text-xs text-[#766B71]">
            <div className="flex flex-wrap gap-4">
              <Link
                href="/privacy"
                className="font-semibold text-[#643143] hover:underline"
              >
                {t("privacy.title")}
              </Link>
              <Link
                href="/terms"
                className="font-semibold text-[#643143] hover:underline"
              >
                {t("terms.title")}
              </Link>
              <Link
                href="/disclaimer"
                className="font-semibold text-[#643143] hover:underline"
              >
                {t("disclaimerPage.title")}
              </Link>
            </div>
            <Link
              href="/contact"
              className="font-semibold text-[#643143] hover:underline"
            >
              {t("footer.contactFeedback")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
