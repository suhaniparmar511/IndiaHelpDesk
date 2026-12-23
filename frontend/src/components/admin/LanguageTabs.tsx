"use client";

import type { CmsLang } from "@/services/adminCmsService";

export const CMS_LANGUAGES: Array<{
  code: CmsLang;
  label: string;
  nativeLabel: string;
}> = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "gu", label: "Gujarati", nativeLabel: "ગુજરાતી" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी" },
];

interface LanguageTabsProps {
  activeLang: CmsLang;
  onChange: (lang: CmsLang) => void;
  completion?: Partial<Record<CmsLang, boolean>>;
}

export function LanguageTabs({
  activeLang,
  onChange,
  completion,
}: LanguageTabsProps) {
  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-1"
      role="tablist"
      aria-label="Content language tabs"
    >
      {CMS_LANGUAGES.map((lang) => {
        const isActive = activeLang === lang.code;
        const isComplete = completion?.[lang.code];
        return (
          <button
            key={lang.code}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(lang.code)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              isActive
                ? "bg-[#643143] text-white shadow-xs"
                : "text-[#292329] hover:bg-white/80"
            }`}
          >
            <span>{lang.nativeLabel}</span>
            {completion && (
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isComplete
                    ? isActive
                      ? "bg-emerald-300"
                      : "bg-emerald-500"
                    : isActive
                    ? "bg-amber-200"
                    : "bg-amber-400"
                }`}
                title={
                  isComplete
                    ? `${lang.label} required fields filled`
                    : `${lang.label} translation incomplete`
                }
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
