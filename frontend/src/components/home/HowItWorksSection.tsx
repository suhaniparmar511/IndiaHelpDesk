"use client";

import { ArrowUpRight, CheckSquare, Search } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function HowItWorksSection() {
  const { t } = useLanguage();

  const steps = [
    {
      step: "01",
      icon: Search,
      title: t("home.step1Title"),
      description: t("home.step1Desc"),
    },
    {
      step: "02",
      icon: CheckSquare,
      title: t("home.step2Title"),
      description: t("home.step2Desc"),
    },
    {
      step: "03",
      icon: ArrowUpRight,
      title: t("home.step3Title"),
      description: t("home.step3Desc"),
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#643143]">
          {t("home.howEyebrow")}
        </span>
        <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#292329] sm:text-3xl">
          {t("home.howTitle")}
        </h2>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {steps.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="rounded-2xl border border-[#EADFE3] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-heading text-2xl font-bold text-[#EADFE3]">
                  {item.step}
                </span>
              </div>
              <h3 className="mt-5 font-heading text-lg font-semibold text-[#292329]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
