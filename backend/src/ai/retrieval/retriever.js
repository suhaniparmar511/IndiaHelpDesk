const KnowledgeDocument = require("../../models/KnowledgeDocument");
require("../../models/Category");
const Service = require("../../models/Service");
const Scheme = require("../../models/Scheme");
const { cosineSimilarity, generateEmbedding } = require("../embeddings/provider");
const {
  parseSearchQuery,
  scoreRecord,
  normalizeToken,
  INTENT_WORDS,
} = require("../../services/smartSearchEngine");

const BOILERPLATE_TERMS = new Set([
  "pradhan", "mantri", "yojana", "mukhyamantri", "pm", "gramin", "shahari",
  "national", "india", "gujarat", "state", "central", "online", "portal",
  "card", "certificate", "application", "process", "status", "download",
  "update", "registration", "પ્રધાનમંત્રી", "યોજના", "પ્રમાણપત્ર", "દાખલો",
  "प्रधानमंत्री", "योजना", "प्रमाण", "पत्र",
]);

function levenshteinDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j += 1) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      matrix[i][j] =
        b[i - 1] === a[j - 1]
          ? matrix[i - 1][j - 1]
          : Math.min(
              matrix[i - 1][j - 1] + 1,
              matrix[i][j - 1] + 1,
              matrix[i - 1][j] + 1
            );
    }
  }
  return matrix[b.length][a.length];
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesTerm(text, kw) {
  if (!text || !kw) return false;
  if (/^[a-z0-9-]+$/i.test(kw)) {
    return new RegExp(`\\b${escapeRegex(kw)}\\b`, "i").test(text);
  }
  return text.includes(kw);
}

function hasFuzzyTokenMatch(haystackWords, kw) {
  if (!kw || kw.length < 5) return false;
  for (const word of haystackWords) {
    if (Math.abs(word.length - kw.length) <= 1 && levenshteinDistance(word, kw) <= 1) {
      return true;
    }
  }
  return false;
}

function scoreKeywordOverlap(doc, keywords = [], currentKeywords = [], actionIntents = []) {
  const rawHaystack = (doc.searchableText || "").toLowerCase();
  const titleText = [doc.title?.en, doc.title?.hi, doc.title?.gu, doc.title?.mr]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (currentKeywords.length === 0 && keywords.length === 0) {
    return 0;
  }

  const normalizedHaystackWords = rawHaystack
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .map(normalizeToken);
  const haystackSet = new Set(normalizedHaystackWords);

  const distinctiveKeywords = currentKeywords.filter(
    (kw) => !BOILERPLATE_TERMS.has(kw)
  );
  let matchedDistinctive = 0;
  let matchedCurrent = 0;
  let titleHits = 0;

  for (const kw of currentKeywords) {
    const inTitle = matchesTerm(titleText, kw);
    const inBody =
      inTitle ||
      matchesTerm(rawHaystack, kw) ||
      haystackSet.has(kw) ||
      hasFuzzyTokenMatch(normalizedHaystackWords, kw);
    if (inTitle) {
      titleHits += 1;
    }
    if (inBody) {
      matchedCurrent += 1;
      if (!BOILERPLATE_TERMS.has(kw)) {
        matchedDistinctive += 1;
      }
    }
  }

  // Prevent false positives when only generic terms like "Pradhan Mantri Yojana" match
  if (distinctiveKeywords.length > 0 && matchedDistinctive === 0) {
    return 0;
  }

  let matchedHistory = 0;
  for (const kw of keywords) {
    if (!currentKeywords.includes(kw) && (rawHaystack.includes(kw) || haystackSet.has(kw))) {
      matchedHistory += 1;
    }
  }

  // Boost documents whose title matches the user's action intent (apply / download / update / status)
  let intentBoost = 0;
  if (actionIntents.length > 0 && titleText) {
    for (const intentKey of actionIntents) {
      const triggers = INTENT_WORDS[intentKey] || [];
      if (triggers.some((t) => titleText.includes(t))) {
        intentBoost += 0.14;
      }
    }
    // Slight preference for main overview/services doc when user says "apply"
    if (actionIntents.includes("apply") && /\b(services|enrol|enrollment|new|registration|application)\b/.test(titleText)) {
      intentBoost += 0.12;
    }
  }

  const base =
    currentKeywords.length > 0
      ? matchedCurrent / currentKeywords.length
      : matchedHistory / Math.max(1, keywords.length);
  const distinctiveTitleHits = distinctiveKeywords.filter((kw) =>
    matchesTerm(titleText, kw)
  ).length;
  const titleBoost = Math.min(0.55, distinctiveTitleHits * 0.28 + titleHits * 0.1);
  const bodyOnlyPenalty =
    distinctiveKeywords.length > 0 && distinctiveTitleHits === 0 ? 0.45 : 1;
  const historyBoost = Math.min(0.12, matchedHistory * 0.04);

  return Math.min(1, (base * 0.55 + titleBoost + historyBoost + intentBoost) * bodyOnlyPenalty);
}

function buildDocFromService(service) {
  return {
    contentType: "service",
    sourceId: service._id,
    slug: service.slug,
    title: service.title,
    shortDescription: service.shortDescription,
    description: service.description,
    eligibility: service.eligibility,
    requiredDocuments: service.requiredDocuments,
    fees: service.fees,
    processingTime: service.processingTime,
    applicationSteps: service.applicationSteps,
    trackingGuide: service.trackingGuide,
    officialPortalName: service.officialPortalName,
    officialUrl: service.officialApplicationUrl || service.officialWebsite || "",
    department: service.department,
    state: service.state,
    verificationStatus: service.verificationStatus || "pending_verification",
    lastVerifiedAt: service.lastVerifiedAt,
  };
}

function buildDocFromScheme(scheme) {
  return {
    contentType: "scheme",
    sourceId: scheme._id,
    slug: scheme.slug,
    title: scheme.title || scheme.name,
    shortDescription: scheme.shortDescription,
    description: scheme.description,
    beneficiaryGroup: scheme.beneficiaryGroup,
    officialPortalName: scheme.officialPortalName,
    officialUrl: scheme.officialApplicationUrl || scheme.officialWebsite || "",
    department: scheme.ministry,
    state: scheme.state,
    verificationStatus: scheme.verificationStatus || "pending_verification",
    lastVerifiedAt: scheme.lastVerifiedAt,
  };
}

async function retrieveFallbackFromCatalog(analysis, limit = 5) {
  const parsed = parseSearchQuery(analysis.rawQuery);
  if (!parsed.tokens.length) return [];

  const [services, schemes] = await Promise.all([
    Service.find({ status: "published" })
      .populate("category", "name slug")
      .lean(),
    Scheme.find({ status: "published" }).lean(),
  ]);

  const candidates = [];
  for (const s of services) {
    const { score } = scoreRecord({
      parsed,
      titleObj: s.title,
      shortDescObj: s.shortDescription,
      descObj: s.description,
      slug: s.slug,
      keywords: s.keywords || [],
      aliases: s.aliases || [],
      tags: s.tags || [],
      categoryName: s.category?.name?.en || "",
      subcategory: s.subcategory || "",
      department: s.department || "",
      featured: Boolean(s.featured),
    });
    if (score >= 24) {
      candidates.push({
        doc: buildDocFromService(s),
        score: Math.min(0.98, score / 160),
      });
    }
  }
  for (const sc of schemes) {
    const { score } = scoreRecord({
      parsed,
      titleObj: sc.title || sc.name,
      shortDescObj: sc.shortDescription,
      descObj: sc.description,
      slug: sc.slug,
      keywords: sc.keywords || [],
      aliases: sc.aliases || [],
      tags: sc.tags || [],
      categoryName: sc.beneficiaryGroup || "",
      subcategory: "",
      department: sc.ministry || "",
      featured: Boolean(sc.featured),
    });
    if (score >= 24) {
      candidates.push({
        doc: buildDocFromScheme(sc),
        score: Math.min(0.98, score / 160),
      });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, limit);
}

async function retrieveKnowledge(
  analysis,
  { limit = 5, confidenceThreshold = 0.15 } = {}
) {
  if (analysis.intent === "off_topic") {
    return [];
  }

  const allDocs = await KnowledgeDocument.find({}).lean();

  // Optional semantic embedding if provider is configured
  let queryEmbedding = null;
  const hasAnyDocEmbeddings = allDocs.some(
    (d) => Array.isArray(d.embedding) && d.embedding.length > 0
  );
  if (hasAnyDocEmbeddings) {
    const emb = await generateEmbedding(analysis.rawQuery);
    if (emb) queryEmbedding = emb.values;
  }

  const scored = allDocs.map((doc) => {
    const kwScore = scoreKeywordOverlap(
      doc,
      analysis.keywords,
      analysis.currentKeywords,
      analysis.actionIntents || []
    );
    const semScore =
      queryEmbedding && doc.embedding?.length
        ? Math.max(0, cosineSimilarity(queryEmbedding, doc.embedding))
        : 0;

    let score = queryEmbedding ? semScore * 0.55 + kwScore * 0.45 : kwScore;

    const matchesBeneficiary =
      analysis.beneficiaryGroup &&
      (doc.beneficiaryGroup || "")
        .toLowerCase()
        .includes(analysis.beneficiaryGroup.toLowerCase());

    if (matchesBeneficiary && score === 0 && analysis.currentKeywords.length <= 2) {
      score = 0.28;
    }

    // Metadata boosts (only when there is some topical or beneficiary match)
    if (kwScore > 0 || semScore > 0.25 || (matchesBeneficiary && score > 0)) {
      if (analysis.state && doc.state === analysis.state) {
        score += 0.12;
      } else if (analysis.state && doc.state === "All India") {
        score += 0.05;
      }
      if (matchesBeneficiary) {
        score += 0.12;
      }
      if (
        (analysis.intent === "scheme_discovery" ||
          analysis.intent === "compare_schemes") &&
        doc.contentType === "scheme"
      ) {
        score += 0.08;
      }
      if (doc.verificationStatus === "verified") {
        score += 0.06;
      }
    }

    return { doc, score: Math.min(1, score) };
  });

  const primaryHits = scored
    .filter((item) => item.score >= confidenceThreshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  // Merge live catalog matches so newly added services (e.g. aadhaar-card-download,
  // aadhaar-address-update) are always discoverable even before a KB re-sync
  const catalogHits = await retrieveFallbackFromCatalog(analysis, limit);
  const byKey = new Map();
  for (const hit of [...primaryHits, ...catalogHits]) {
    const key = `${hit.doc.contentType}:${hit.doc.slug}`;
    const existing = byKey.get(key);
    if (!existing || hit.score > existing.score) {
      byKey.set(key, hit);
    }
  }

  return Array.from(byKey.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

module.exports = {
  retrieveKnowledge,
};
