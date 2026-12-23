"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { translate, translateRaw } from "@/locales";
import {
  ALL_LANGUAGE_CODES,
  LANGUAGE_OPTIONS,
  getLanguageMeta,
  type LanguageCode,
  type LanguageOption,
} from "@/constants/languages";

export { LANGUAGE_OPTIONS };
export type { LanguageOption };

const STORAGE_KEY = "ihd_language";
const LANG_EVENT = "ihd-language-change";

function subscribeLanguage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANG_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANG_EVENT, callback);
  };
}

function getClientLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    if (saved && ALL_LANGUAGE_CODES.includes(saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return "en";
}

function getServerLanguage(): LanguageCode {
  return "en";
}

interface LanguageContextValue {
  language: LanguageCode;
  languageMeta: LanguageOption;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  tRaw: <T = unknown>(key: string) => T;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribeLanguage,
    getClientLanguage,
    getServerLanguage
  );
  const languageMeta = getLanguageMeta(language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = "ltr";
  }, [language]);

  const setLanguage = useCallback((lang: LanguageCode) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
      window.dispatchEvent(new Event(LANG_EVENT));
    } catch {
      // ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) =>
      translate(language, key, vars),
    [language]
  );

  const tRaw = useCallback(
    <T = unknown,>(key: string) => translateRaw<T>(language, key),
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{ language, languageMeta, setLanguage, t, tRaw }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
