const Service = require("../models/Service");
const Scheme = require("../models/Scheme");
const Category = require("../models/Category");
const ServiceGuide = require("../models/ServiceGuide");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { pickTranslation } = require("../utils/language");
const {
  serializeCategory,
  serializeGuide,
  serializeScheme,
  serializeService,
} = require("./serializer");
const { parseSearchQuery, scoreRecord } = require("./smartSearchEngine");

const SUGGESTIONS_CACHE = new Map();
const SUGGESTIONS_TTL_MS = 60 * 1000;
const MAX_SUGGESTIONS_CACHE = 200;

function getCachedSuggestions(key) {
  const entry = SUGGESTIONS_CACHE.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    SUGGESTIONS_CACHE.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedSuggestions(key, data) {
  if (SUGGESTIONS_CACHE.size >= MAX_SUGGESTIONS_CACHE) {
    const oldest = SUGGESTIONS_CACHE.keys().next().value;
    if (oldest) SUGGESTIONS_CACHE.delete(oldest);
  }
  SUGGESTIONS_CACHE.set(key, {
    data,
    expiresAt: Date.now() + SUGGESTIONS_TTL_MS,
  });
}

function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSearchSort(sortParam, titleField = "title.en") {
  switch (sortParam) {
    case "oldest":
      return { createdAt: 1 };
    case "title_asc":
      return { [titleField]: 1 };
    case "title_desc":
      return { [titleField]: -1 };
    default:
      return { createdAt: -1 };
  }
}

async function resolveCategoryId(categoryParam) {
  if (!categoryParam || typeof categoryParam !== "string") return null;
  const trimmed = categoryParam.trim();
  if (!trimmed) return null;

  if (/^[a-f\d]{24}$/i.test(trimmed)) {
    return trimmed;
  }

  const cat = await Category.findOne({ slug: trimmed.toLowerCase() }).select(
    "_id"
  );
  return cat ? cat._id : "NO_MATCH";
}

function buildTokenOrClauses(tokens, fields) {
  const clauses = [];
  for (const tok of tokens) {
    if (!tok || tok.length < 2) continue;
    const re = new RegExp(escapeRegex(tok), "i");
    for (const field of fields) {
      clauses.push({ [field]: re });
    }
  }
  return clauses;
}

async function unifiedSearch({ query, lang = "en" }) {
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10 });

  if (!q) {
    return {
      results: {
        services: [],
        schemes: [],
        categories: [],
        guides: [],
      },
      pagination: buildPaginationMeta({ page, limit, total: 0 }),
    };
  }

  const categoryId = await resolveCategoryId(query.category);
  if (categoryId === "NO_MATCH") {
    return {
      results: {
        services: [],
        schemes: [],
        categories: [],
        guides: [],
      },
      pagination: buildPaginationMeta({ page, limit, total: 0 }),
    };
  }

  const parsed = parseSearchQuery(q);
  const searchTokens = parsed.tokens.length > 0 ? parsed.tokens : [q];

  const stateFilter =
    typeof query.state === "string" && query.state.trim()
      ? new RegExp(`^${escapeRegex(query.state.trim())}$`, "i")
      : null;

  const serviceFields = [
    "title.en", "title.hi", "title.gu", "title.mr",
    "shortDescription.en", "shortDescription.hi", "shortDescription.gu", "shortDescription.mr",
    "description.en", "keywords", "aliases", "tags", "department", "state", "slug",
  ];
  const schemeFields = [
    "name.en", "name.hi", "name.gu", "name.mr",
    "shortDescription.en", "shortDescription.hi", "shortDescription.gu", "shortDescription.mr",
    "description.en", "keywords", "aliases", "tags", "department", "state", "slug",
  ];
  const categoryFields = [
    "name.en", "name.hi", "name.gu", "name.mr",
    "description.en", "description.hi", "description.gu", "description.mr",
  ];
  const guideFields = [
    "title.en", "title.hi", "title.gu", "title.mr",
    "introduction.en", "introduction.hi", "introduction.gu", "introduction.mr",
  ];

  const serviceFilter = {
    status: "published",
    $or: buildTokenOrClauses(searchTokens, serviceFields),
  };
  if (stateFilter) serviceFilter.state = stateFilter;
  if (categoryId) serviceFilter.category = categoryId;

  const schemeFilter = {
    status: "published",
    $or: buildTokenOrClauses(searchTokens, schemeFields),
  };
  if (stateFilter) schemeFilter.state = stateFilter;
  if (categoryId) schemeFilter.category = categoryId;

  const categoryFilter = {
    status: "published",
    $or: buildTokenOrClauses(searchTokens, categoryFields),
  };
  if (categoryId) categoryFilter._id = categoryId;

  const guideFilter = {
    status: "published",
    $or: buildTokenOrClauses(searchTokens, guideFields),
  };

  const serviceSort = buildSearchSort(query.sort, "title.en");
  const schemeSort = buildSearchSort(query.sort, "name.en");
  const categorySort = buildSearchSort(query.sort, "name.en");
  const guideSort = buildSearchSort(query.sort, "title.en");

  const [
    services,
    servicesTotal,
    schemes,
    schemesTotal,
    categories,
    categoriesTotal,
    guides,
    guidesTotal,
  ] = await Promise.all([
    Service.find(serviceFilter)
      .populate("category")
      .sort(serviceSort)
      .skip(skip)
      .limit(limit),
    Service.countDocuments(serviceFilter),
    Scheme.find(schemeFilter)
      .populate("category")
      .sort(schemeSort)
      .skip(skip)
      .limit(limit),
    Scheme.countDocuments(schemeFilter),
    Category.find(categoryFilter).sort(categorySort).skip(skip).limit(limit),
    Category.countDocuments(categoryFilter),
    ServiceGuide.find(guideFilter).sort(guideSort).skip(skip).limit(limit),
    ServiceGuide.countDocuments(guideFilter),
  ]);

  // Rank services by smart relevance when using default relevance sort
  const rankedServices =
    !query.sort || query.sort === "relevance"
      ? [...services].sort((a, b) => {
          const sa = scoreRecord({
            parsed,
            titleObj: a.title,
            descObj: a.shortDescription || a.description,
            slug: a.slug,
            keywords: a.keywords,
            aliases: a.aliases,
            tags: a.tags,
            department: a.department,
            featured: a.featured,
            lang,
          }).score;
          const sb = scoreRecord({
            parsed,
            titleObj: b.title,
            descObj: b.shortDescription || b.description,
            slug: b.slug,
            keywords: b.keywords,
            aliases: b.aliases,
            tags: b.tags,
            department: b.department,
            featured: b.featured,
            lang,
          }).score;
          return sb - sa;
        })
      : services;

  const total = servicesTotal + schemesTotal + categoriesTotal + guidesTotal;

  return {
    results: {
      services: rankedServices.map((s) => serializeService(s, lang)),
      schemes: schemes.map((s) => serializeScheme(s, lang)),
      categories: categories.map((c) => serializeCategory(c, lang)),
      guides: guides.map((g) => serializeGuide(g, lang)),
    },
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

function truncateDescription(text, maxLen = 140) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function mapServiceSuggestion(doc, lang, matchType = "exact") {
  const title = pickTranslation(doc.title, lang);
  const desc =
    pickTranslation(doc.shortDescription, lang) ||
    pickTranslation(doc.description, lang);
  const categoryName =
    doc.category && typeof doc.category === "object" && doc.category.name
      ? pickTranslation(doc.category.name, lang)
      : "";

  return {
    id: String(doc._id),
    title,
    description: truncateDescription(desc),
    type: "service",
    category: categoryName || "Service",
    url: `/services/${doc.slug}`,
    matchType,
  };
}

function mapSchemeSuggestion(doc, lang, matchType = "exact") {
  const title = pickTranslation(doc.name, lang);
  const desc =
    pickTranslation(doc.shortDescription, lang) ||
    pickTranslation(doc.description, lang);
  const categoryName =
    doc.category && typeof doc.category === "object" && doc.category.name
      ? pickTranslation(doc.category.name, lang)
      : "";

  return {
    id: String(doc._id),
    title,
    description: truncateDescription(desc),
    type: "scheme",
    category: categoryName || "Scheme",
    url: `/schemes/${doc.slug}`,
    matchType,
  };
}

function mapCategorySuggestion(doc, lang, matchType = "related") {
  const title = pickTranslation(doc.name, lang);
  const desc = pickTranslation(doc.description, lang);

  return {
    id: String(doc._id),
    title,
    description: truncateDescription(desc),
    type: "category",
    category: title,
    url: `/categories/${doc.slug}`,
    matchType,
  };
}

async function getSearchSuggestions({ query, lang = "en" }) {
  const rawQ = typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const requestedLimit = Number.parseInt(query.limit, 10);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 8)
    : 8;

  if (!rawQ) {
    const cacheKey = `popular:${lang}:${limit}`;
    const cached = getCachedSuggestions(cacheKey);
    if (cached) return cached;

    const [services, schemes, categories] = await Promise.all([
      Service.find({ status: "published" })
        .select("title shortDescription description slug category featured")
        .populate("category", "name slug")
        .sort({ featured: -1, createdAt: -1 })
        .limit(4)
        .lean(),
      Scheme.find({ status: "published" })
        .select("name shortDescription description slug category featured")
        .populate("category", "name slug")
        .sort({ featured: -1, createdAt: -1 })
        .limit(2)
        .lean(),
      Category.find({ status: "published" })
        .select("name description slug displayOrder")
        .sort({ displayOrder: 1, createdAt: -1 })
        .limit(2)
        .lean(),
    ]);

    const popular = [
      ...services.map((s) => mapServiceSuggestion(s, lang, "exact")),
      ...schemes.map((s) => mapSchemeSuggestion(s, lang, "exact")),
      ...categories.map((c) => mapCategorySuggestion(c, lang, "related")),
    ].slice(0, limit);

    setCachedSuggestions(cacheKey, popular);
    return popular;
  }

  if (rawQ.length < 2) {
    return [];
  }

  const cacheKey = `q:${lang}:${limit}:${rawQ.toLowerCase()}`;
  const cached = getCachedSuggestions(cacheKey);
  if (cached) return cached;

  const parsed = parseSearchQuery(rawQ);
  const tokens = parsed.tokens.length > 0 ? parsed.tokens : [rawQ.toLowerCase()];

  const serviceFields = [
    "title.en", "title.hi", "title.gu", "title.mr",
    "shortDescription.en", "shortDescription.hi", "shortDescription.gu", "shortDescription.mr",
    "description.en", "keywords", "aliases", "tags", "department", "slug",
  ];
  const schemeFields = [
    "name.en", "name.hi", "name.gu", "name.mr",
    "shortDescription.en", "shortDescription.hi", "shortDescription.gu", "shortDescription.mr",
    "description.en", "keywords", "aliases", "tags", "department", "slug",
  ];
  const categoryFields = [
    "name.en", "name.hi", "name.gu", "name.mr",
    "description.en", "description.hi", "description.gu", "description.mr",
  ];

  let [services, schemes, categories] = await Promise.all([
    Service.find({
      status: "published",
      $or: buildTokenOrClauses(tokens, serviceFields),
    })
      .select(
        "title shortDescription description slug category keywords aliases tags department featured"
      )
      .populate("category", "name slug")
      .limit(30)
      .lean(),
    Scheme.find({
      status: "published",
      $or: buildTokenOrClauses(tokens, schemeFields),
    })
      .select(
        "name shortDescription description slug category keywords aliases tags department featured"
      )
      .populate("category", "name slug")
      .limit(20)
      .lean(),
    Category.find({
      status: "published",
      $or: buildTokenOrClauses(tokens, categoryFields),
    })
      .select("name description slug displayOrder")
      .limit(10)
      .lean(),
  ]);

  // Fuzzy fallback: if regex token search yielded 0 services & 0 schemes (e.g. "passprot" or "licens"),
  // scan published catalogue titles/keywords in memory using bounded Levenshtein fuzzy matching.
  if (services.length === 0 && schemes.length === 0) {
    [services, schemes] = await Promise.all([
      Service.find({ status: "published" })
        .select(
          "title shortDescription description slug category keywords aliases tags department featured"
        )
        .populate("category", "name slug")
        .limit(100)
        .lean(),
      Scheme.find({ status: "published" })
        .select(
          "name shortDescription description slug category keywords aliases tags department featured"
        )
        .populate("category", "name slug")
        .limit(60)
        .lean(),
    ]);
  }

  const ranked = [];

  for (const doc of services) {
    const categoryName =
      doc.category && typeof doc.category === "object" && doc.category.name
        ? pickTranslation(doc.category.name, lang)
        : "";
    const { score, matchType } = scoreRecord({
      parsed,
      titleObj: doc.title,
      descObj: doc.shortDescription || doc.description,
      slug: doc.slug,
      keywords: doc.keywords,
      aliases: doc.aliases,
      tags: doc.tags,
      categoryName,
      department: doc.department,
      featured: doc.featured,
      typeWeight: 8,
      lang,
    });
    if (score > 0) {
      ranked.push({
        item: mapServiceSuggestion(doc, lang, matchType),
        score,
      });
    }
  }

  for (const doc of schemes) {
    const categoryName =
      doc.category && typeof doc.category === "object" && doc.category.name
        ? pickTranslation(doc.category.name, lang)
        : "";
    const { score, matchType } = scoreRecord({
      parsed,
      titleObj: doc.name,
      descObj: doc.shortDescription || doc.description,
      slug: doc.slug,
      keywords: doc.keywords,
      aliases: doc.aliases,
      tags: doc.tags,
      categoryName,
      department: doc.department,
      featured: doc.featured,
      typeWeight: 5,
      lang,
    });
    if (score > 0) {
      ranked.push({
        item: mapSchemeSuggestion(doc, lang, matchType),
        score,
      });
    }
  }

  for (const doc of categories) {
    const { score, matchType } = scoreRecord({
      parsed,
      titleObj: doc.name,
      descObj: doc.description,
      slug: doc.slug,
      typeWeight: 2,
      lang,
    });
    if (score > 0) {
      ranked.push({
        item: mapCategorySuggestion(doc, lang, matchType),
        score,
      });
    }
  }

  ranked.sort(
    (a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title)
  );

  const deduped = [];
  const seen = new Set();
  for (const entry of ranked) {
    const key = `${entry.item.type}:${entry.item.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(entry.item);
    if (deduped.length >= limit) break;
  }

  setCachedSuggestions(cacheKey, deduped);
  return deduped;
}

module.exports = {
  unifiedSearch,
  getSearchSuggestions,
};
