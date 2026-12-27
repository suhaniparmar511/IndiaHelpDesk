const { pickTranslation } = require("../utils/language");

const CONVERSATIONAL_STOPWORDS = new Set([
  "i", "me", "my", "we", "our", "you", "your", "want", "need", "would", "like",
  "to", "for", "of", "in", "on", "at", "by", "from", "with", "the", "a", "an",
  "is", "am", "are", "was", "were", "be", "how", "can", "could", "do", "does",
  "did", "what", "which", "where", "when", "why", "tell", "about", "please",
  "give", "help", "info", "information", "details", "process", "procedure",
  "online", "portal", "website", "government", "govt", "service", "services",
  "scheme", "schemes", "india", "indian", "card", "certificate", "form",
  // Hindi/Gujarati/Marathi transliterated filler
  "mujhe", "muje", "mera", "meri", "kya", "kaise", "kaha", "chahiye", "karna",
  "karne", "hai", "hain", "ke", "liye", "ka", "ki", "ko", "se", "mein", "batao",
  "mare", "mane", "maru", "che", "chhe", "kevi", "rite", "mate", "joiye", "karvu",
  "mala", "majha", "kasa", "kase", "aahe", "ahe", "sathi", "pahije", "kara",
]);

// Important intent verbs preserved from the user's natural-language query
const INTENT_WORDS = {
  apply: ["apply", "enrol", "enroll", "enrolment", "enrollment", "new", "make", "banwana", "kadhavvo", "kadhavvu", "banana", "get", "obtain"],
  download: ["download", "epc", "e-aadhaar", "e-epic", "e-pan", "print", "reprint", "pdf", "lost", "retrieve", "missing", "forgot"],
  update: ["update", "change", "correct", "correction", "modify", "edit", "address", "mobile", "phone", "name", "dob", "biometric", "sudharo", "badalna"],
  status: ["status", "track", "tracking", "check", "verify", "verification"],
  link: ["link", "linking", "seeding"],
  renew: ["renew", "renewal"],
  register: ["register", "registration"],
};

const SYNONYM_MAP = {
  aadhar: "aadhaar",
  adhar: "aadhaar",
  adhaar: "aadhaar",
  aadhaar: "aadhaar",
  uidai: "aadhaar",
  uid: "aadhaar",
  "आधार": "aadhaar",
  "આધાર": "aadhaar",
  license: "licence",
  dl: "driving",
  "ड्राइविंग": "driving",
  "લાઇસન્સ": "licence",
  "લાયસન્સ": "licence",
  pancard: "pan",
  "पैन": "pan",
  "पॅन": "pan",
  rationcard: "ration",
  pds: "ration",
  "राशन": "ration",
  "રેશન": "ration",
  epf: "epfo",
  pf: "epfo",
  uan: "epfo",
  "आय": "income",
  "आवक": "income",
  "આવક": "income",
  "उत्पन्न": "income",
  aavak: "income",
  utpanna: "income",
  dakhlo: "certificate",
  dakhla: "certificate",
  "दाखला": "certificate",
  "દાખલો": "certificate",
  "जाति": "caste",
  "જાતિ": "caste",
  "निवास": "domicile",
  "રહેઠાણ": "domicile",
  "मतदाता": "voter",
  "મતદાર": "voter",
  epic: "voter",
  "पासपोर्ट": "passport",
  "પાસપોર્ટ": "passport",
  "छात्रवृत्ति": "scholarship",
  "शिष्यवृत्ति": "scholarship",
  "શિષ્યવૃત્તિ": "scholarship",
  chalan: "challan",
  banwana: "apply",
  kadhavvo: "apply",
  kadhavvu: "apply",
  badalna: "update",
  sudharo: "update",
};

const SEARCH_RANK_WEIGHTS = {
  exactTitle: 140,
  prefixTitle: 110,
  exactAliasOrKeyword: 90,
  intentMatch: 48,
  distinctiveTokenInTitle: 32,
  distinctiveTokenInKeywordOrCat: 20,
  fuzzyTokenMatch: 16,
  descriptionMatch: 10,
  featuredBoost: 8,
  serviceTypeBoost: 6,
};

function normalizeToken(raw) {
  const lower = String(raw || "").toLowerCase().trim();
  if (!lower) return "";
  return SYNONYM_MAP[lower] || lower;
}

function parseSearchQuery(rawQuery) {
  const cleaned = String(rawQuery || "")
    .replace(/[?!.,;:'"()\[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const rawTokens = cleaned.split(" ").filter(Boolean);
  const intents = new Set();
  const tokens = [];
  const seenTokens = new Set();

  for (const rt of rawTokens) {
    const lower = rt.toLowerCase();
    for (const [intentKey, triggers] of Object.entries(INTENT_WORDS)) {
      if (triggers.includes(lower)) {
        intents.add(intentKey);
      }
    }

    if (CONVERSATIONAL_STOPWORDS.has(lower)) continue;

    const normalized = normalizeToken(lower);
    if (normalized.length < 2) continue;

    if (!seenTokens.has(normalized)) {
      seenTokens.add(normalized);
      tokens.push(normalized);
    }
  }

  // Fallback if all words were stopwords (e.g. "how to apply")
  const fallbackTokens =
    tokens.length > 0
      ? tokens
      : rawTokens
          .map((t) => normalizeToken(t))
          .filter((t) => t.length >= 2);

  return {
    raw: cleaned,
    tokens: fallbackTokens.slice(0, 8),
    intents: Array.from(intents),
  };
}

function levenshteinBounded(a, b, maxDist) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const m = a.length;
  const n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    let rowMin = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      curr.push(val);
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    prev = curr;
  }
  return prev[n];
}

function hasFuzzyTokenMatch(queryToken, poolTokens) {
  if (queryToken.length < 4) return false;
  const maxDist = queryToken.length >= 7 ? 2 : 1;
  for (const pt of poolTokens) {
    if (pt.length < 4) continue;
    if (pt.startsWith(queryToken) || queryToken.startsWith(pt)) return true;
    if (levenshteinBounded(queryToken, pt, maxDist) <= maxDist) return true;
  }
  return false;
}

function scoreRecord({
  parsed,
  titleObj,
  descObj,
  slug = "",
  keywords = [],
  aliases = [],
  tags = [],
  categoryName = "",
  department = "",
  featured = false,
  typeWeight = 0,
  lang = "en",
}) {
  const rawLower = parsed.raw.toLowerCase();
  const primaryTitle = (pickTranslation(titleObj, lang) || "").toLowerCase();
  const allTitles = [
    primaryTitle,
    titleObj?.en,
    titleObj?.hi,
    titleObj?.gu,
    titleObj?.mr,
  ]
    .filter(Boolean)
    .map((t) => String(t).toLowerCase());

  const slugText = String(slug || "").replace(/-/g, " ").toLowerCase();
  const titleWords = new Set(
    `${allTitles.join(" ")} ${slugText}`
      .split(/[\s\-–—/(),]+/)
      .map((w) => normalizeToken(w))
      .filter((w) => w.length >= 2)
  );

  const aliasPool = [...(keywords || []), ...(aliases || []), ...(tags || [])]
    .map((t) => String(t).toLowerCase())
    .filter(Boolean);
  const aliasWords = new Set(
    aliasPool
      .join(" ")
      .split(/[\s\-–—/(),]+/)
      .map((w) => normalizeToken(w))
      .filter((w) => w.length >= 2)
  );

  const metaPool = `${categoryName} ${department}`.toLowerCase();
  const descText = [
    pickTranslation(descObj, lang),
    descObj?.en,
    descObj?.hi,
    descObj?.gu,
    descObj?.mr,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let score = 0;
  let exactTitleMatched = false;
  let tokenMatchCount = 0;
  let titleTokenHits = 0;
  let fuzzyHits = 0;

  if (allTitles.some((t) => t === rawLower)) {
    score += SEARCH_RANK_WEIGHTS.exactTitle;
    exactTitleMatched = true;
  } else if (allTitles.some((t) => t.startsWith(rawLower) || rawLower.includes(t))) {
    score += SEARCH_RANK_WEIGHTS.prefixTitle;
    exactTitleMatched = true;
  }

  if (aliasPool.some((a) => a === rawLower || rawLower.includes(a))) {
    score += SEARCH_RANK_WEIGHTS.exactAliasOrKeyword;
  }

  const intentOnlyWords = new Set([
    "apply", "download", "update", "status", "link", "renew", "register",
  ]);
  const distinctiveTokens = parsed.tokens.filter((t) => !intentOnlyWords.has(t));
  const targetTokens =
    distinctiveTokens.length > 0 ? distinctiveTokens : parsed.tokens;

  for (const tok of targetTokens) {
    const inTitle =
      titleWords.has(tok) ||
      allTitles.some((t) => t.includes(tok)) ||
      slugText.includes(tok);
    const inAliasOrMeta =
      aliasWords.has(tok) ||
      aliasPool.some((a) => a.includes(tok)) ||
      metaPool.includes(tok);
    const inDesc = descText.includes(tok);

    if (inTitle) {
      score += SEARCH_RANK_WEIGHTS.distinctiveTokenInTitle;
      titleTokenHits += 1;
      tokenMatchCount += 1;
    } else if (inAliasOrMeta) {
      score += SEARCH_RANK_WEIGHTS.distinctiveTokenInKeywordOrCat;
      tokenMatchCount += 1;
    } else if (hasFuzzyTokenMatch(tok, titleWords) || hasFuzzyTokenMatch(tok, aliasWords)) {
      score += SEARCH_RANK_WEIGHTS.fuzzyTokenMatch;
      fuzzyHits += 1;
      tokenMatchCount += 1;
    } else if (inDesc) {
      score += SEARCH_RANK_WEIGHTS.descriptionMatch;
      tokenMatchCount += 1;
    }
  }

  // Require at least one distinctive token match (or exact title match) so unrelated services never appear
  if (tokenMatchCount === 0 && !exactTitleMatched) {
    return { score: 0, matchType: "none" };
  }

  // Intent alignment boost (e.g. "download aadhaar" -> Aadhaar Card Download, "apply aadhaar" -> Aadhaar Services)
  const titleAndSlug = `${primaryTitle} ${slugText}`;
  if (parsed.intents.includes("download")) {
    if (/\b(download|e-aadhaar|e-pan|e-epic|pvc|reprint|lost)\b/.test(titleAndSlug)) {
      score += SEARCH_RANK_WEIGHTS.intentMatch;
    }
  }
  if (parsed.intents.includes("update")) {
    if (/\b(update|address|correction|change|mobile)\b/.test(titleAndSlug)) {
      score += SEARCH_RANK_WEIGHTS.intentMatch;
    }
  }
  if (parsed.intents.includes("status")) {
    if (/\b(status|track|check|verification)\b/.test(titleAndSlug)) {
      score += SEARCH_RANK_WEIGHTS.intentMatch;
    }
  }
  if (parsed.intents.includes("link")) {
    if (/\b(link|linking)\b/.test(titleAndSlug)) {
      score += SEARCH_RANK_WEIGHTS.intentMatch;
    }
  }
  if (parsed.intents.includes("apply")) {
    // Prefer core application/enrolment/umbrella service over secondary linking/reprint services
    if (
      /\b(enrol|enrolment|apply|new|registration|services)\b/.test(titleAndSlug) &&
      !/\b(link|linking|pvc|reprint)\b/.test(titleAndSlug)
    ) {
      score += SEARCH_RANK_WEIGHTS.intentMatch * 0.8;
    }
    if (/\b(link|linking)\b/.test(titleAndSlug) && !parsed.intents.includes("link")) {
      score -= 15;
    }
  }

  // Penalize secondary matches where none of the distinctive tokens appear in title/slug
  if (titleTokenHits === 0 && !exactTitleMatched && fuzzyHits === 0) {
    score = Math.round(score * 0.6);
  }

  score += typeWeight + (featured ? SEARCH_RANK_WEIGHTS.featuredBoost : 0);

  let matchType = "related";
  if (exactTitleMatched || titleTokenHits >= targetTokens.length) {
    matchType = "exact";
  } else if (titleTokenHits > 0) {
    matchType = "intent";
  } else if (fuzzyHits > 0) {
    matchType = "fuzzy";
  }

  return { score, matchType };
}

module.exports = {
  parseSearchQuery,
  scoreRecord,
  normalizeToken,
  INTENT_WORDS,
};
