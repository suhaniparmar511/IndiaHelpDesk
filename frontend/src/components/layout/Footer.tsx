"use client";

import Link from "next/link";
import { Globe } from "lucide-react";
import { Logo } from "./Logo";
import { LANGUAGE_OPTIONS, useLanguage } from "@/contexts/LanguageContext";

export function Footer() {
  const { language, setLanguage, t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#EADFE3] bg-[#F8F5F6] text-[#292329]">
      <div className="mx-auto max-w-7xl px-4 py-12 pb-[max(3rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand Identity */}
          <div className="space-y-4">
            <Logo variant="footer" />
            <p className="text-sm leading-relaxed text-[#766B71]">
              {t("footer.description")}
            </p>
            <p className="text-xs leading-relaxed text-[#766B71]">
              {t("disclaimerPage.p1")}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-semibold text-[#292329]">
              {t("footer.quickLinks")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#766B71]">
              <li>
                <Link href="/" className="transition-colors hover:text-[#643143]">
                  {t("nav.home")}
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("nav.services")}
                </Link>
              </li>
              <li>
                <Link
                  href="/schemes"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("schemes.title")}
                </Link>
              </li>
              <li>
                <Link
                  href="/assistant"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("nav.assistant")}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("footer.aboutUs")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Information & Support */}
          <div>
            <h3 className="font-heading text-sm font-semibold text-[#292329]">
              {t("footer.supportLegal")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#766B71]">
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("footer.contactFeedback")}
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("footer.faq")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="transition-colors hover:text-[#643143]"
                >
                  {t("footer.disclaimer")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Available Languages */}
          <div>
            <h3 className="flex items-center gap-1.5 font-heading text-sm font-semibold text-[#292329]">
              <Globe className="h-4 w-4 text-[#643143]" />
              <span>{t("nav.language")}</span>
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    language === opt.code
                      ? "border-[#643143] bg-[#643143] text-white"
                      : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143] hover:text-[#643143]"
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-[#766B71]">
              {t("footer.contactEmail")}
            </p>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="mt-10 space-y-3 border-t border-[#EADFE3] pt-6 text-xs text-[#766B71]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>© {currentYear} IndiaHelpDesk. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/privacy" className="hover:text-[#643143]">
                {t("footer.privacy")}
              </Link>
              <Link href="/terms" className="hover:text-[#643143]">
                {t("footer.terms")}
              </Link>
              <Link href="/disclaimer" className="hover:text-[#643143]">
                {t("footer.disclaimer")}
              </Link>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-[#766B71]">
            {t("disclaimerPage.p2")} {t("disclaimerPage.p3")}
          </p>
        </div>
      </div>
    </footer>
  );
}
