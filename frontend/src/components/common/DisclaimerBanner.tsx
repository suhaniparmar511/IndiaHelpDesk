"use client";

import { Info } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();

  return (
    <div
      role="note"
      className={`flex items-start gap-3 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] ${
        compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3 text-xs sm:text-sm"
      } text-[#292329]`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
      <p className="leading-relaxed text-[#766B71]">
        <strong className="font-semibold text-[#292329]">
          {t("disclaimer.title")}
        </strong>{" "}
        {t("disclaimer.text")}
      </p>
    </div>
  );
}
