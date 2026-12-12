"use client";

import Link from "next/link";
import { Landmark } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Logo({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();

  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[#643143]"
      aria-label="IndiaHelpDesk"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#643143] text-white shadow-xs">
        <Landmark className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-base font-bold tracking-tight text-[#292329] sm:text-lg">
          India<span className="text-[#643143]">HelpDesk</span>
        </span>
        {!compact && (
          <span className="text-[10px] font-medium tracking-wide text-[#766B71]">
            {t("nav.tagline")}
          </span>
        )}
      </span>
    </Link>
  );
}
