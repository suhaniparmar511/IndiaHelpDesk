const env = require("../../config/env");
const Service = require("../../models/Service");
const Scheme = require("../../models/Scheme");

const NON_NAVIGABLE_INTENTS = new Set(["off_topic", "greeting", "compare_schemes"]);

function pickLocalizedTitle(record, lang) {
  if (!record) return "";
  const titleObj = record.title || record.name;
  if (!titleObj || typeof titleObj === "string") return titleObj || record.slug;
  return titleObj[lang] || titleObj.en || titleObj.hi || titleObj.gu || record.slug;
}

function buildDestinationUrl(type, slug) {
  const safeSlug = encodeURIComponent(String(slug || "").trim());
  return type === "scheme" ? `/schemes/${safeSlug}` : `/services/${safeSlug}`;
}

function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function searchPublishedCatalogueFallback(analysis, lang) {
  const keywords = (analysis?.currentKeywords || []).filter((k) => k.length >= 2);
  if (keywords.length === 0) return [];

  const orClauses = keywords.flatMap((kw) => {
    const re = new RegExp(escapeRegex(kw), "i");
    return [
      { "title.en": re },
      { "title.hi": re },
      { "title.gu": re },
      { "title.mr": re },
      { "name.en": re },
      { "name.hi": re },
      { "name.gu": re },
      { "name.mr": re },
      { slug: re },
      { keywords: re },
    ];
  });

  const [services, schemes] = await Promise.all([
    Service.find({ status: "published", $or: orClauses })
      .select("_id slug title shortDescription keywords")
      .limit(12)
      .lean(),
    Scheme.find({ status: "published", $or: orClauses })
      .select("_id slug name shortDescription keywords")
      .limit(8)
      .lean(),
  ]);

  const queryLower = String(analysis.rawQuery || "").toLowerCase();
  const results = [];

  for (const s of services) {
    const titleLang = pickLocalizedTitle(s, lang);
    const titleEn = (s.title?.en || "").toLowerCase();
    const haystack = [titleEn, titleLang.toLowerCase(), s.slug, ...(s.keywords || [])]
      .join(" ")
      .toLowerCase();
    const hits = keywords.filter((kw) => haystack.includes(kw)).length;
    const exactTitleMatch =
      (titleEn && queryLower.includes(titleEn)) ||
      (titleLang && queryLower.includes(titleLang.toLowerCase()));
    const baseScore = keywords.length > 0 ? hits / keywords.length : 0;
    const confidence = Number(
      Math.min(1, exactTitleMatch ? Math.max(baseScore, 0.85) : baseScore * 0.85).toFixed(2)
    );
    if (confidence > 0) {
      results.push({
        id: s._id.toString(),
        title: titleLang,
        slug: s.slug,
        type: "service",
        confidence,
        url: buildDestinationUrl("service", s.slug),
        exactTitleMatch,
      });
    }
  }

  for (const sc of schemes) {
    const titleLang = pickLocalizedTitle(sc, lang);
    const titleEn = (sc.name?.en || "").toLowerCase();
    const haystack = [titleEn, titleLang.toLowerCase(), sc.slug, ...(sc.keywords || [])]
      .join(" ")
      .toLowerCase();
    const hits = keywords.filter((kw) => haystack.includes(kw)).length;
    const exactTitleMatch =
      (titleEn && queryLower.includes(titleEn)) ||
      (titleLang && queryLower.includes(titleLang.toLowerCase()));
    const baseScore = keywords.length > 0 ? hits / keywords.length : 0;
    const confidence = Number(
      Math.min(1, exactTitleMatch ? Math.max(baseScore, 0.85) : baseScore * 0.85).toFixed(2)
    );
    if (confidence > 0) {
      results.push({
        id: sc._id.toString(),
        title: titleLang,
        slug: sc.slug,
        type: "scheme",
        confidence,
        url: buildDestinationUrl("scheme", sc.slug),
        exactTitleMatch,
      });
    }
  }

  return results;
}

async function resolveServiceNavigation({ analysis, retrievedItems = [] }) {
  const threshold = env.aiNavigationConfidenceThreshold ?? 0.55;
  const lang = analysis?.language || "en";

  if (
    analysis?.isInjection ||
    NON_NAVIGABLE_INTENTS.has(analysis?.intent)
  ) {
    return {
      matchedService: null,
      suggestions: [],
      navigation: {
        shouldNavigate: false,
        url: null,
        title: null,
        type: null,
        confidence: 0,
        reason: NON_NAVIGABLE_INTENTS.has(analysis?.intent)
          ? "general_or_comparison"
          : "no_match",
      },
    };
  }

  const serviceSlugs = [];
  const schemeSlugs = [];
  for (const { doc } of retrievedItems) {
    if (!doc?.slug) continue;
    if (doc.contentType === "scheme") schemeSlugs.push(doc.slug);
    else serviceSlugs.push(doc.slug);
  }

  const [publishedServices, publishedSchemes] = await Promise.all([
    serviceSlugs.length
      ? Service.find({ slug: { $in: serviceSlugs }, status: "published" })
          .select("_id slug title shortDescription")
          .lean()
      : [],
    schemeSlugs.length
      ? Scheme.find({ slug: { $in: schemeSlugs }, status: "published" })
          .select("_id slug name shortDescription")
          .lean()
      : [],
  ]);

  const serviceMap = new Map(publishedServices.map((s) => [s.slug, s]));
  const schemeMap = new Map(publishedSchemes.map((s) => [s.slug, s]));

  const queryLower = String(analysis.rawQuery || "").toLowerCase();
  const candidates = [];

  for (const { doc, score } of retrievedItems) {
    const dbRecord =
      doc.contentType === "scheme"
        ? schemeMap.get(doc.slug)
        : serviceMap.get(doc.slug);
    if (!dbRecord) continue;

    const titleEn = (dbRecord.title?.en || dbRecord.name?.en || "").toLowerCase();
    const titleLang = pickLocalizedTitle(dbRecord, lang);
    const slugLower = String(dbRecord.slug || "").toLowerCase();
    const titleHaystack = `${titleEn} ${titleLang.toLowerCase()} ${slugLower}`;
    const exactTitleMatch =
      (titleEn && queryLower.includes(titleEn)) ||
      (titleLang && queryLower.includes(titleLang.toLowerCase()));

    const queryTokens = (analysis.currentKeywords || []).filter(
      (k) => k.length >= 3 && !["card", "certificate", "apply", "download", "status", "online"].includes(k)
    );
    const titleTokenHits = queryTokens.filter((t) => titleHaystack.includes(t)).length;
    const titleRatio =
      queryTokens.length > 0 ? titleTokenHits / queryTokens.length : 0;

    let adjustedScore = score;
    if (exactTitleMatch) {
      adjustedScore = Math.max(score, 0.92);
    } else if (titleRatio > 0) {
      adjustedScore = Math.min(1, score * 0.65 + titleRatio * 0.35 + 0.1);
    } else if (queryTokens.length > 0) {
      // Penalize body-only matches when none of the distinctive query tokens appear in the title/slug
      adjustedScore = score * 0.55;
    }

    const confidence = Number(Math.min(1, adjustedScore).toFixed(2));

    candidates.push({
      id: dbRecord._id.toString(),
      title: titleLang,
      slug: dbRecord.slug,
      type: doc.contentType === "scheme" ? "scheme" : "service",
      confidence,
      url: buildDestinationUrl(doc.contentType, dbRecord.slug),
      exactTitleMatch,
    });
  }

  if (candidates.length === 0) {
    const fallbackCandidates = await searchPublishedCatalogueFallback(analysis, lang);
    candidates.push(...fallbackCandidates);
  }

  if (candidates.length === 0) {
    return {
      matchedService: null,
      suggestions: [],
      navigation: {
        shouldNavigate: false,
        url: null,
        title: null,
        type: null,
        confidence: 0,
        reason: "no_published_match",
      },
    };
  }

  candidates.sort((a, b) => b.confidence - a.confidence);
  const top = candidates[0];
  const second = candidates[1];

  const isDistinctTop =
    !second ||
    top.exactTitleMatch ||
    top.confidence >= 0.65 ||
    top.confidence - second.confidence >= 0.05;

  const shouldNavigate = top.confidence >= threshold && isDistinctTop;

  let reason = "low_confidence";
  if (shouldNavigate) {
    reason = "high_confidence_match";
  } else if (candidates.length > 1 && top.confidence >= 0.25) {
    reason = "multiple_matches";
  }

  return {
    matchedService: {
      id: top.id,
      title: top.title,
      slug: top.slug,
      type: top.type,
      confidence: top.confidence,
      url: top.url,
    },
    suggestions: candidates.slice(0, 4).map((c) => ({
      id: c.id,
      title: c.title,
      slug: c.slug,
      type: c.type,
      confidence: c.confidence,
      url: c.url,
    })),
    navigation: {
      shouldNavigate,
      url: shouldNavigate ? top.url : null,
      title: shouldNavigate ? top.title : null,
      type: shouldNavigate ? top.type : null,
      confidence: top.confidence,
      reason,
    },
  };
}

module.exports = {
  resolveServiceNavigation,
};
