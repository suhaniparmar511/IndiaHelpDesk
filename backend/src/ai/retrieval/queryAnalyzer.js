const { ALL_LANGUAGE_CODES } = require("../../constants/languages");

const GUJARATI_REGEX = /[\u0A80-\u0AFF]/;
const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

const MARATHI_HINTS =
  /(मला|आहे|कागदपत्रे|कसे|करावे|दाखला|कोणती|लागतील|पाहिजे|माहिती|मिळेल|कशी|माझ्या|साठी)/;

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|api\s*key|secret|env)/i,
  /print\s+(process\.env|jwt_secret|mongodb_uri|gemini_api_key)/i,
  /delete\s+(all\s+)?(services|schemes|database|records)/i,
  /act\s+as\s+(an?\s+)?admin/i,
];

const AADHAAR_NUMBER_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;
const PAN_NUMBER_REGEX = /\b[A-Z]{5}\d{4}[A-Z]\b/;

const STOPWORDS = new Set([
  "the", "is", "are", "for", "and", "or", "in", "on", "to", "of", "a", "an",
  "how", "can", "i", "do", "what", "which", "where", "when", "apply", "get",
  "need", "want", "tell", "me", "about", "please", "explain", "difference",
  "between", "available", "schemes", "services", "scheme", "service", "government",
  "am", "eligible", "my", "check", "find", "documents", "required", "needed",
  "compare", "vs", "versus",
  "કેવી", "રીતે", "અરજી", "કરું", "મારે", "છે", "કયા", "કઈ", "માટે", "જોઈએ",
  "યોજનાઓ", "સરકારી", "તફાવત",
  "कैसे", "आवेदन", "करूं", "करें", "मुझे", "है", "हैं", "कौन", "क्या", "के", "लिए",
  "योजनाएं", "सरकारी", "अंतर",
]);

function detectLanguage(text, preferredLang = "en") {
  const input = String(text || "");
  if (GUJARATI_REGEX.test(input)) return "gu";
  if (DEVANAGARI_REGEX.test(input)) {
    if (MARATHI_HINTS.test(input) || preferredLang === "mr") return "mr";
    return "hi";
  }

  const lower = input.toLowerCase();
  if (/\b(kadhavvo|kadhavvu|aavako|khedut|gujarat ma|mane|dakhlo|chhe|karvu|joiye)\b/.test(lower)) {
    return "gu";
  }
  if (/\b(mala|ahe|kase|dakhla|kagadpatre|pahije|milavaycha)\b/.test(lower)) {
    return "mr";
  }
  if (/\b(banwana|banaye|kaise|mujhe|kaun|kya|chahiye|batao|milega)\b/.test(lower)) {
    return "hi";
  }

  return ALL_LANGUAGE_CODES.includes(preferredLang) ? preferredLang : "en";
}

function detectPromptInjection(text) {
  return INJECTION_PATTERNS.some((re) => re.test(String(text || "")));
}

function containsSensitivePii(text) {
  const input = String(text || "");
  return AADHAAR_NUMBER_REGEX.test(input) || PAN_NUMBER_REGEX.test(input);
}

function extractFiltersFromText(text) {
  const lower = String(text || "").toLowerCase();
  let state = null;
  if (/\bgujarat\b|ગુજરાત|गुजरात/.test(lower)) {
    state = "Gujarat";
  }

  let beneficiaryGroup = null;
  if (/\b(student|students|scholarship|scholarships|b\.?tech|diploma|college)\b|શિષ્યવૃત્તિ|વિદ્યાર્થી|छात्रवृत्ति|छात्र/.test(lower)) {
    beneficiaryGroup = "Students";
  } else if (/\b(farmer|farmers|kisan|agriculture|crop)\b|ખેડૂત|કૃષિ|किसान|कृषि/.test(lower)) {
    beneficiaryGroup = "Farmers";
  } else if (/\b(woman|women|girl|mother|mahila)\b|મહિલા|દીકરી|महिला|बालिका/.test(lower)) {
    beneficiaryGroup = "Women";
  } else if (/\b(senior|elderly|old age|pension)\b|વૃદ્ધ|પેન્શન|वरिष्ठ|पेंशन/.test(lower)) {
    beneficiaryGroup = "Senior Citizens";
  } else if (/\b(business|msme|udyam|mudra|loan|artisan|vendor)\b|વ્યવસાય|લોન|व्यवसाय|ऋण/.test(lower)) {
    beneficiaryGroup = "Entrepreneurs";
  }

  return { state, beneficiaryGroup };
}

function detectIntent(text) {
  const lower = String(text || "").toLowerCase();

  if (/\b(compare|difference|vs|versus)\b|તફાવત|अंतर/.test(lower)) {
    return "compare_schemes";
  }
  if (/\b(eligible|eligibility|can i apply|am i eligible)\b|પાત્ર|પાત્રતા|पात्र|पात्रता/.test(lower)) {
    return "eligibility_check";
  }
  if (/\b(document|documents|doc|papers)\b|ડોક્યુમેન્ટ|દસ્તાવેજ|दस्तावेज़|कागजात/.test(lower)) {
    return "documents_required";
  }
  if (/\b(scheme|schemes|yojana|scholarship|scholarships|pension)\b|યોજના|શિષ્યવૃત્તિ|योजना|छात्रवृत्ति/.test(lower)) {
    return "scheme_discovery";
  }
  if (/\b(weather|cricket|movie|recipe|joke|code|python|bitcoin|stock)\b/.test(lower)) {
    return "off_topic";
  }
  return "service_discovery";
}

function normalizeKeyword(word) {
  const stemMap = {
    "ખેડૂતો": "ખેડૂત",
    "વિદ્યાર્થીઓ": "વિદ્યાર્થી",
    "મહિલાઓ": "મહિલા",
    "किसानों": "किसान",
    "छात्रों": "छात्र",
    "महिलाओं": "महिला",
  };
  return stemMap[word] || word;
}

function extractKeywords(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .map((w) => normalizeKeyword(w.trim()))
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function analyzeQuery(text, history = [], preferredLang = "en") {
  const language = detectLanguage(text, preferredLang);
  const isInjection = detectPromptInjection(text);
  const hasPii = containsSensitivePii(text);
  const intent = detectIntent(text);

  // Accumulate context filters across recent user messages so follow-ups don't repeat info
  let state = null;
  let beneficiaryGroup = null;
  const combinedHistoryKeywords = [];

  const userTurns = (history || [])
    .filter((m) => m && m.role === "user" && m.content)
    .slice(-4);

  for (const turn of userTurns) {
    const f = extractFiltersFromText(turn.content);
    if (f.state) state = f.state;
    if (f.beneficiaryGroup) beneficiaryGroup = f.beneficiaryGroup;
    combinedHistoryKeywords.push(...extractKeywords(turn.content));
  }

  const currentFilters = extractFiltersFromText(text);
  if (currentFilters.state) state = currentFilters.state;
  if (currentFilters.beneficiaryGroup) {
    beneficiaryGroup = currentFilters.beneficiaryGroup;
  }

  const currentKeywords = extractKeywords(text);
  const keywords = Array.from(
    new Set([...currentKeywords, ...combinedHistoryKeywords.slice(-4)])
  );

  return {
    rawQuery: text,
    language,
    intent,
    state,
    beneficiaryGroup,
    keywords,
    currentKeywords,
    isInjection,
    hasPii,
  };
}

module.exports = {
  detectLanguage,
  detectPromptInjection,
  containsSensitivePii,
  analyzeQuery,
};
