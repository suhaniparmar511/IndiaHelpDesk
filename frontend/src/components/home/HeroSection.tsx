"use client";

import { useRouter } from "next/navigation";
import { Mic } from "lucide-react";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { useVoiceModal } from "@/contexts/VoiceModalContext";

export function HeroSection() {
  const router = useRouter();
  const { t, tRaw } = useLanguage();
  const { openVoiceModal } = useVoiceModal();
  const suggestions = tRaw<string[]>("hero.suggestions") || [];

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

          <div className="mt-8">
            <SmartSearchBar showButtonIcon size="lg" />
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={openVoiceModal}
              className="group inline-flex w-full items-center gap-3.5 rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] px-4 py-3 text-left transition-colors hover:border-[#643143]/50 hover:bg-white sm:w-auto cursor-pointer"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#643143] text-white shadow-xs transition-transform group-hover:scale-105">
                <Mic className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-heading text-sm font-bold text-[#292329]">
                  {t("voice.speakProblem")}
                </span>
                <span className="block text-xs text-[#766B71]">
                  {t("voice.speakProblemSubtitle")}
                </span>
              </span>
            </button>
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
