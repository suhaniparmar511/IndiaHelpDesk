import en from "./en.json";
import hi from "./hi.json";
import gu from "./gu.json";
import mr from "./mr.json";
import type { LanguageCode } from "@/types";

export const LOCALES: Record<LanguageCode, Record<string, unknown>> = {
  en,
  hi,
  gu,
  mr,
};

function getNestedValue(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

export function translate(
  lang: LanguageCode,
  key: string,
  vars?: Record<string, string | number>
): string {
  const raw =
    getNestedValue(LOCALES[lang], key) ?? getNestedValue(LOCALES.en, key);

  if (typeof raw !== "string") {
    return key;
  }

  if (!vars) return raw;

  return Object.entries(vars).reduce(
    (str, [k, v]) => str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v)),
    raw
  );
}

export function translateRaw<T = unknown>(lang: LanguageCode, key: string): T {
  const raw =
    getNestedValue(LOCALES[lang], key) ?? getNestedValue(LOCALES.en, key);
  return raw as T;
}
