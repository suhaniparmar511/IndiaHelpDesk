"use client";

import { useRouter } from "next/navigation";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";
import { useLanguage } from "@/contexts/LanguageContext";

export function HeroSection() {
  const router = useRouter();
  const { t, tRaw } = useLanguage();
  const suggestions = tRaw<string[]>("hero.suggestions") || [];

  return (
    <section className="border-b border-[#EADFE3] bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center rounded-full border border-[#EADFE3] bg-[#F8F5F6] px-3.5 py-1 text-xs font-semibold tracking-wider text-[#643143]">
            {t("hero.eyebrow")}
          </span>

          <h1 className="mt-5 font-heading text-[clamp(1.85rem,4.5vw,3rem)] font-extrabold leading-[1.15] tracking-tight text-[#292329]">
            {t("hero.headline")}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#766B71] sm:text-lg">
            {t("hero.subtext")}
          </p>

          <div className="mt-8">
            <SmartSearchBar showButtonIcon size="lg" />
          </div>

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
