const { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } = require("../constants");
const AppError = require("./AppError");

function resolveLanguage(req, { strict = false } = {}) {
  const rawQuery = req.query?.lang || req.query?.language;
  const rawHeader = req.headers?.["x-language"] || req.headers?.["accept-language"];

  let candidate = rawQuery;
  if (!candidate && typeof rawHeader === "string" && rawHeader.trim()) {
    candidate = rawHeader.split(",")[0].split("-")[0].trim();
  }

  if (!candidate) {
    return DEFAULT_LANGUAGE;
  }

  const normalized = String(candidate).trim().toLowerCase();
  if (SUPPORTED_LANGUAGES.includes(normalized)) {
    return normalized;
  }

  if (strict || rawQuery) {
    throw new AppError(
      `Unsupported language '${candidate}'. Supported languages: ${SUPPORTED_LANGUAGES.join(", ")}`,
      400
    );
  }

  return DEFAULT_LANGUAGE;
}

/**
 * Picks the requested language value from a multilingual object { en, hi, gu },
 * falling back explicitly to English (en) if the requested translation is empty/missing.
 */
function pickTranslation(field, lang = DEFAULT_LANGUAGE) {
  if (field == null) return "";
  if (typeof field === "string") return field;
  if (Array.isArray(field)) return field;

  const target = field[lang];
  if (Array.isArray(target)) {
    return target.length > 0 ? target : field[DEFAULT_LANGUAGE] || [];
  }
  if (typeof target === "string" && target.trim() !== "") {
    return target;
  }

  const fallback = field[DEFAULT_LANGUAGE];
  if (Array.isArray(fallback)) return fallback;
  if (typeof fallback === "string") return fallback;

  return "";
}

module.exports = {
  resolveLanguage,
  pickTranslation,
};
