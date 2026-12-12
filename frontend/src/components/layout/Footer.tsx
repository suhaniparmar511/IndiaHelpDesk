"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { LANGUAGE_OPTIONS, useLanguage } from "@/contexts/LanguageContext";
import { usePublicCategories } from "@/hooks/usePublicContent";

export function Footer() {
  const { language, setLanguage, t } = useLanguage();
  const { data: categories = [] } = usePublicCategories(language);
  const popularCats = categories.slice(0, 6);

  return (
    <footer className="border-t border-[#EADFE3] bg-[#F8F5F6] text-[#292329]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed text-[#766B71]">
              {t("footer.description")}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    language === opt.code
                      ? "border-[#643143] bg-[#643143] text-white"
                      : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-[#292329]">
              {t("footer.quickLinks")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#766B71]">
              <li>
                <Link href="/services" className="hover:text-[#643143]">
                  {t("nav.services")}
                </Link>
              </li>
              <li>
                <Link href="/schemes" className="hover:text-[#643143]">
                  {t("schemes.title")}
                </Link>
              </li>
              <li>
                <Link href="/assistant" className="hover:text-[#643143]">
                  {t("nav.assistant")}
                </Link>
              </li>
              <li>
                <Link href="/eligibility" className="hover:text-[#643143]">
                  {t("footer.eligibilityChecker")}
                </Link>
              </li>
              <li>
                <Link href="/checklist" className="hover:text-[#643143]">
                  {t("footer.documentChecklist")}
                </Link>
              </li>
              <li>
                <Link href="/states" className="hover:text-[#643143]">
                  {t("footer.stateServices")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-[#292329]">
              {t("footer.popularCategories")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#766B71]">
              {popularCats.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="hover:text-[#643143]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-[#292329]">
              {t("footer.supportLegal")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#766B71]">
              <li>
                <Link href="/about" className="hover:text-[#643143]">
                  {t("footer.aboutUs")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#643143]">
                  {t("footer.contactFeedback")}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#643143]">
                  {t("footer.faq")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#643143]">
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#643143]">
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-[#643143]">
                  {t("footer.disclaimer")}
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-[#643143]">
                  {t("footer.adminPortal")}
                </Link>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#766B71]">
              {t("footer.contactEmail")}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#EADFE3] pt-6 text-xs text-[#766B71] sm:flex-row sm:items-center sm:justify-between">
          <p>{t("footer.copyright")}</p>
          <p>{t("footer.initialCoverage")}</p>
        </div>
      </div>
    </footer>
  );
}
