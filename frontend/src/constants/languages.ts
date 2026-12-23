export type LanguageCode = "en" | "hi" | "gu" | "mr";

export type SpeechSupportTier = "full" | "browser_dependent" | "text_fallback";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  bcp47: string;
  script: string;
  sttSupport: SpeechSupportTier;
  ttsSupport: SpeechSupportTier;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    bcp47: "en-IN",
    script: "Latin",
    sttSupport: "full",
    ttsSupport: "full",
  },
  {
    code: "hi",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    bcp47: "hi-IN",
    script: "Devanagari",
    sttSupport: "full",
    ttsSupport: "full",
  },
  {
    code: "gu",
    label: "Gujarati",
    nativeLabel: "ગુજરાતી",
    bcp47: "gu-IN",
    script: "Gujarati",
    sttSupport: "full",
    ttsSupport: "full",
  },
  {
    code: "mr",
    label: "Marathi",
    nativeLabel: "मराठी",
    bcp47: "mr-IN",
    script: "Devanagari",
    sttSupport: "full",
    ttsSupport: "full",
  },
];

export const ALL_LANGUAGE_CODES: LanguageCode[] = LANGUAGE_OPTIONS.map(
  (l) => l.code
);

export function getLanguageMeta(code: string): LanguageOption {
  return LANGUAGE_OPTIONS.find((l) => l.code === code) || LANGUAGE_OPTIONS[0];
}
