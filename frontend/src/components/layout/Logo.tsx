"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Landmark } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { BRAND_NAME } from "@/constants/brand";

let hasPlayedNavbarReveal = false;

interface LogoProps {
  compact?: boolean;
  variant?: "navbar" | "footer" | "static";
}

export function Logo({ compact = false, variant = "navbar" }: LogoProps) {
  const { t } = useLanguage();
  const [animateReveal, setAnimateReveal] = useState(false);

  useEffect(() => {
    if (variant !== "navbar" || hasPlayedNavbarReveal) return;
    hasPlayedNavbarReveal = true;
    const startTimer = window.setTimeout(() => {
      setAnimateReveal(true);
    }, 0);
    const timer = window.setTimeout(() => {
      setAnimateReveal(false);
    }, 2300);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(timer);
    };
  }, [variant]);

  const wrapperClasses =
    variant === "footer"
      ? "ihd-logo-footer-shine relative inline-flex items-center gap-2.5 rounded-lg py-0.5 pr-1 focus-visible:outline-2 focus-visible:outline-[#643143]"
      : `relative inline-flex items-center gap-2.5 overflow-hidden rounded-lg py-0.5 pr-1 focus-visible:outline-2 focus-visible:outline-[#643143] ${
          animateReveal ? "ihd-logo-animate" : ""
        }`;

  return (
    <Link href="/" className={wrapperClasses} aria-label={BRAND_NAME}>
      {animateReveal && (
        <>
          <span
            aria-hidden="true"
            className="ihd-logo-glow pointer-events-none absolute -inset-2 rounded-full bg-[#643143]/25 blur-md"
          />
          <span
            aria-hidden="true"
            className="ihd-logo-streak pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-transparent via-[#EADFE3]/80 to-transparent"
          />
        </>
      )}

      <span className="ihd-logo-icon relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#643143] text-white shadow-xs">
        <Landmark className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <span className="relative z-10 flex flex-col leading-none">
        <span className="ihd-logo-wordmark font-heading text-base font-bold tracking-tight text-[#292329] sm:text-lg">
          India<span className="text-[#643143]">HelpDesk</span>
        </span>
        {!compact && (
          <span className="ihd-logo-slogan text-[10px] font-medium tracking-wide text-[#766B71]">
            {t("nav.tagline")}
          </span>
        )}
      </span>
    </Link>
  );
}
