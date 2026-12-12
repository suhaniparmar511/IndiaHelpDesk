"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/common/Button";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { useLanguage } from "@/contexts/LanguageContext";

export function HeroSection() {
  const router = useRouter();
  const { t, tRaw } = useLanguage();
  const [query, setQuery] = useState("");
  const suggestions = tRaw<string[]>("hero.suggestions") || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/services"
    );
  };

  return (
    <section className="border-b border-[#EADFE3] bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center rounded-full border border-[#EADFE3] bg-[#F8F5F6] px-3.5 py-1 text-xs font-semibold tracking-wider text-[#643143]">
            {t("hero.eyebrow")}
          </span>

          <h1 className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-[#292329] sm:text-5xl sm:leading-[1.14]">
            {t("hero.headline")}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#766B71] sm:text-lg">
            {t("hero.subtext")}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("hero.searchPlaceholder")}
                aria-label={t("hero.searchPlaceholder")}
                className="h-12 w-full rounded-xl border border-[#EADFE3] bg-white pl-11 pr-4 text-sm text-[#292329] placeholder:text-[#766B71] shadow-xs focus:border-[#643143] focus:outline-none"
              />
            </div>
            <Button type="submit" size="lg" className="rounded-xl sm:px-7">
              {t("hero.searchButton")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#766B71]">
              {t("hero.tryLabel")}
            </span>
            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() =>
                  router.push(`/search?q=${encodeURIComponent(item)}`)
                }
                className="rounded-full border border-[#EADFE3] bg-[#F8F5F6] px-3 py-1 text-xs font-medium text-[#292329] transition-colors hover:border-[#643143] hover:text-[#643143] cursor-pointer"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <IllustrationSlot
            name="hero-government"
            title={t("hero.illustrationTitle")}
            caption={t("hero.illustrationCaption")}
            priority
          />
        </div>
      </div>
    </section>
  );
}
