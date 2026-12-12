"use client";

import { BookOpenCheck, Globe2, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function TrustIndicators() {
  const { t } = useLanguage();

  const indicators = [
    {
      icon: ShieldCheck,
      title: t("trust.officialTitle"),
      description: t("trust.officialDesc"),
    },
    {
      icon: Globe2,
      title: t("trust.multilingualTitle"),
      description: t("trust.multilingualDesc"),
    },
    {
      icon: BookOpenCheck,
      title: t("trust.stepsTitle"),
      description: t("trust.stepsDesc"),
    },
  ];

  return (
    <section className="border-b border-[#EADFE3] bg-[#F8F5F6]">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-3 lg:px-8">
        {indicators.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EADFE3] bg-white text-[#643143]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-sm font-semibold text-[#292329]">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#766B71]">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
