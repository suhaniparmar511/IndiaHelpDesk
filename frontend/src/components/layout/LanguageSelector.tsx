"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import {
  LANGUAGE_OPTIONS,
  useLanguage,
} from "@/contexts/LanguageContext";
import { useUserAuth } from "@/contexts/UserAuthContext";

interface LanguageSelectorProps {
  compact?: boolean;
  align?: "left" | "right";
}

export function LanguageSelector({
  compact = false,
  align = "right",
}: LanguageSelectorProps) {
  const { language, languageMeta, setLanguage, t } = useLanguage();
  const { isAuthenticated, updateProfile } = useUserAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const handleSelect = (code: (typeof LANGUAGE_OPTIONS)[number]["code"]) => {
    setLanguage(code);
    setOpen(false);
    if (isAuthenticated) {
      updateProfile({ preferredLanguage: code }).catch(() => {});
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("nav.selectLanguage")}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EADFE3] bg-white px-2.5 text-xs font-medium text-[#292329] transition-colors hover:border-[#643143]/50 focus:border-[#643143] focus:outline-none cursor-pointer"
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
        <span className="truncate">
          {compact ? languageMeta.nativeLabel : `${languageMeta.nativeLabel} (${languageMeta.label})`}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#766B71]" />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("nav.selectLanguage")}
          className={`absolute top-[calc(100%+6px)] z-50 w-48 rounded-xl border border-[#EADFE3] bg-white p-1.5 shadow-xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const isSelected = opt.code === language;
            return (
              <li key={opt.code} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelect(opt.code)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#F8F5F6] font-semibold text-[#643143]"
                      : "text-[#292329] hover:bg-[#F8F5F6]"
                  }`}
                >
                  <span>{opt.nativeLabel}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-[#643143]" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
