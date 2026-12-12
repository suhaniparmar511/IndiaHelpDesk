"use client";

import Link from "next/link";
import { Accordion } from "@/components/common/Accordion";
import { GENERAL_FAQS } from "@/data/faqs";
import { getLocalizedFaq } from "@/data/localizedContent";
import { useLanguage } from "@/contexts/LanguageContext";

export function HomeFaqSection() {
  const { language, t } = useLanguage();
  const localizedFaqs = GENERAL_FAQS.map((f) => getLocalizedFaq(f, language));

  return (
    <section className="border-t border-[#EADFE3] bg-white py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#643143]">
              {t("home.faqEyebrow")}
            </span>
            <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#292329] sm:text-3xl">
              {t("home.faqTitle")}
            </h2>
          </div>
          <Link
            href="/faq"
            className="text-sm font-medium text-[#643143] hover:underline"
          >
            {t("home.viewAllFaqs")}
          </Link>
        </div>

        <div className="mt-8">
          <Accordion items={localizedFaqs} />
        </div>
      </div>
    </section>
  );
}
