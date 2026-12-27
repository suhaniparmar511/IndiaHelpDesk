"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { HelpCircle, Search, X } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Accordion } from "@/components/common/Accordion";
import { Button } from "@/components/common/Button";
import { GENERAL_FAQS } from "@/data/faqs";
import { getLocalizedFaq } from "@/data/localizedContent";
import { useLanguage } from "@/contexts/LanguageContext";

export function FaqSearchClient() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const localizedFaqs = useMemo(
    () => GENERAL_FAQS.map((f) => getLocalizedFaq(f, language)),
    [language]
  );

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const f of GENERAL_FAQS) {
      if (f.category) unique.add(f.category);
    }
    return Array.from(unique);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localizedFaqs.filter((f, idx) => {
      const cat = GENERAL_FAQS[idx]?.category || "";
      if (selectedCategory !== "all" && cat !== selectedCategory) return false;
      if (!q) return true;
      return (
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory, localizedFaqs]);

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("faq.breadcrumb") }]} />

      {/* Header */}
      <div className="overflow-hidden rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] text-[#643143]">
            <HelpCircle className="h-6 w-6" />
          </span>
          <div className="flex-1">
            <h1 className="font-heading text-3xl font-bold text-[#292329] sm:text-4xl">
              {t("faq.title")}
            </h1>
            <p className="mt-2 text-sm text-[#766B71] sm:text-base">
              {t("faq.subtitle")}
            </p>
          </div>
        </div>

        {/* Search input */}
        <div className="relative mt-6 max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("faq.searchPlaceholder")}
            aria-label={t("faq.searchPlaceholder")}
            className="h-11 w-full rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/50 pl-10 pr-10 text-sm text-[#292329] focus:border-[#643143] focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("searchBar.clearSearch")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#766B71] hover:bg-[#EADFE3]/60 hover:text-[#292329] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === "all"
                  ? "border-[#643143] bg-[#643143] text-white"
                  : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
              }`}
            >
              {t("services.all")}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "border-[#643143] bg-[#643143] text-white"
                    : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Accordion List */}
      <div className="rounded-2xl border border-[#EADFE3] bg-white p-4 shadow-xs sm:p-6">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-8 text-center">
            <p className="text-sm text-[#766B71]">{t("faq.noMatch")}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
            >
              {t("common.reset")}
            </Button>
          </div>
        ) : (
          <Accordion items={filtered} />
        )}
      </div>

      {/* Final Contact CTA */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#292329]">
            {t("contact.title")}
          </h2>
          <p className="mt-1 text-sm text-[#766B71]">{t("contact.subtitle")}</p>
        </div>
        <Link href="/contact" className="shrink-0">
          <Button className="bg-[#643143] text-white hover:bg-[#643546] active:bg-[#522837]">
            {t("footer.contactFeedback")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
