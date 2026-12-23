const INDIAN_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", bcp47: "en-IN", script: "Latin", sttSupport: "full", ttsSupport: "full", uiTranslated: true },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", bcp47: "hi-IN", script: "Devanagari", sttSupport: "full", ttsSupport: "full", uiTranslated: true },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", bcp47: "gu-IN", script: "Gujarati", sttSupport: "full", ttsSupport: "full", uiTranslated: true },
  { code: "mr", name: "Marathi", nativeName: "मराठी", bcp47: "mr-IN", script: "Devanagari", sttSupport: "full", ttsSupport: "full", uiTranslated: true },
];

const ALL_LANGUAGE_CODES = INDIAN_LANGUAGES.map((l) => l.code);

const LANGUAGE_BY_CODE = new Map(INDIAN_LANGUAGES.map((l) => [l.code, l]));

module.exports = {
  INDIAN_LANGUAGES,
  ALL_LANGUAGE_CODES,
  LANGUAGE_BY_CODE,
};
