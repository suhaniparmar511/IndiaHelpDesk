"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Accordion } from "@/components/common/Accordion";
import { GENERAL_FAQS } from "@/data/faqs";
import { getLocalizedFaq } from "@/data/localizedContent";
import { useLanguage } from "@/contexts/LanguageContext";

export function FaqSearchClient() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const localized = GENERAL_FAQS.map((f) => getLocalizedFaq(f, language));
    if (!q) return localized;
    return localized.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
    );
  }, [query, language]);

  return (
    <>
      <Breadcrumbs items={[{ label: t("faq.breadcrumb") }]} />
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-[#292329]">
          {t("faq.title")}
        </h1>
        <p className="mt-2 text-sm text-[#766B71]">{t("faq.subtitle")}</p>
      </div>

      <div className="space-y-6">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("faq.searchPlaceholder")}
            aria-label={t("faq.searchPlaceholder")}
            className="h-11 w-full rounded-xl border border-[#EADFE3] bg-white pl-10 pr-4 text-sm text-[#292329]"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-6 text-sm text-[#766B71]">
            {t("faq.noMatch")}
          </p>
        ) : (
          <Accordion items={filtered} />
        )}
      </div>
    </>
  );
}
