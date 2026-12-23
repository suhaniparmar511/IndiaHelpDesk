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

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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

async function unifiedSearch({ query, lang = "en" }) {
  const q = typeof query.q === "string" ? query.q.trim() : "";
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

  const regex = new RegExp(escapeRegex(q), "i");
  const stateFilter =
    typeof query.state === "string" && query.state.trim()
      ? new RegExp(`^${escapeRegex(query.state.trim())}$`, "i")
      : null;

  const serviceFilter = {
    status: "published",
    $or: [
      { "title.en": regex },
      { "title.hi": regex },
      { "title.gu": regex },
      { "shortDescription.en": regex },
      { "shortDescription.hi": regex },
      { "shortDescription.gu": regex },
      { "description.en": regex },
      { keywords: regex },
      { aliases: regex },
      { tags: regex },
      { state: regex },
    ],
  };
  if (stateFilter) serviceFilter.state = stateFilter;
  if (categoryId) serviceFilter.category = categoryId;

  const schemeFilter = {
    status: "published",
    $or: [
      { "name.en": regex },
      { "name.hi": regex },
      { "name.gu": regex },
      { "shortDescription.en": regex },
      { "shortDescription.hi": regex },
      { "shortDescription.gu": regex },
      { "description.en": regex },
      { keywords: regex },
      { aliases: regex },
      { tags: regex },
      { state: regex },
    ],
  };
  if (stateFilter) schemeFilter.state = stateFilter;
  if (categoryId) schemeFilter.category = categoryId;

  const categoryFilter = {
    status: "published",
    $or: [
      { "name.en": regex },
      { "name.hi": regex },
      { "name.gu": regex },
      { "description.en": regex },
      { "description.hi": regex },
      { "description.gu": regex },
    ],
  };
  if (categoryId) categoryFilter._id = categoryId;

  const guideFilter = {
    status: "published",
    $or: [
      { "title.en": regex },
      { "title.hi": regex },
      { "title.gu": regex },
      { "introduction.en": regex },
      { "introduction.hi": regex },
      { "introduction.gu": regex },
    ],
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

  const total = servicesTotal + schemesTotal + categoriesTotal + guidesTotal;

  return {
    results: {
      services: services.map((s) => serializeService(s, lang)),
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

function scoreSuggestion({
  titleObj,
  descObj,
  keywords = [],
  aliases = [],
  tags = [],
  featured = false,
  typeWeight = 0,
  lang,
  containsRegex,
  prefixRegex,
}) {
  let score = typeWeight + (featured ? 10 : 0);
  const primaryTitle = pickTranslation(titleObj, lang) || "";
  const enTitle = (titleObj && titleObj.en) || "";
  const hiTitle = (titleObj && titleObj.hi) || "";
  const guTitle = (titleObj && titleObj.gu) || "";

  if (prefixRegex.test(primaryTitle) || prefixRegex.test(enTitle)) {
    score += 100;
  } else if (
    containsRegex.test(primaryTitle) ||
    containsRegex.test(enTitle) ||
    containsRegex.test(hiTitle) ||
    containsRegex.test(guTitle)
  ) {
    score += 60;
  }

  const termPool = [...(keywords || []), ...(aliases || []), ...(tags || [])];
  if (termPool.some((term) => prefixRegex.test(term))) {
    score += 50;
  } else if (termPool.some((term) => containsRegex.test(term))) {
    score += 35;
  }

  const primaryDesc = pickTranslation(descObj, lang) || "";
  if (containsRegex.test(primaryDesc)) {
    score += 20;
  }

  return score;
}

function mapServiceSuggestion(doc, lang) {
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
  };
}

function mapSchemeSuggestion(doc, lang) {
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
  };
}

function mapCategorySuggestion(doc, lang) {
  const title = pickTranslation(doc.name, lang);
  const desc = pickTranslation(doc.description, lang);

  return {
    id: String(doc._id),
    title,
    description: truncateDescription(desc),
    type: "category",
    category: title,
    url: `/categories/${doc.slug}`,
  };
}

async function getSearchSuggestions({ query, lang = "en" }) {
  const rawQ = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const requestedLimit = Number.parseInt(query.limit, 10);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 8)
    : 8;

  // Empty query returns popular/featured published records from MongoDB
  if (!rawQ) {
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

    return [
      ...services.map((s) => mapServiceSuggestion(s, lang)),
      ...schemes.map((s) => mapSchemeSuggestion(s, lang)),
      ...categories.map((c) => mapCategorySuggestion(c, lang)),
    ].slice(0, limit);
  }

  // Minimum query length of 2 characters for dynamic suggestions
  if (rawQ.length < 2) {
    return [];
  }

  const escaped = escapeRegex(rawQ);
  const containsRegex = new RegExp(escaped, "i");
  const prefixRegex = new RegExp(`^${escaped}`, "i");

  const serviceFilter = {
    status: "published",
    $or: [
      { "title.en": containsRegex },
      { "title.hi": containsRegex },
      { "title.gu": containsRegex },
      { "shortDescription.en": containsRegex },
      { "shortDescription.hi": containsRegex },
      { "shortDescription.gu": containsRegex },
      { "description.en": containsRegex },
      { "description.hi": containsRegex },
      { "description.gu": containsRegex },
      { keywords: containsRegex },
      { aliases: containsRegex },
      { tags: containsRegex },
    ],
  };

  const schemeFilter = {
    status: "published",
    $or: [
      { "name.en": containsRegex },
      { "name.hi": containsRegex },
      { "name.gu": containsRegex },
      { "shortDescription.en": containsRegex },
      { "shortDescription.hi": containsRegex },
      { "shortDescription.gu": containsRegex },
      { "description.en": containsRegex },
      { "description.hi": containsRegex },
      { "description.gu": containsRegex },
      { keywords: containsRegex },
      { aliases: containsRegex },
      { tags: containsRegex },
    ],
  };

  const categoryFilter = {
    status: "published",
    $or: [
      { "name.en": containsRegex },
      { "name.hi": containsRegex },
      { "name.gu": containsRegex },
      { "description.en": containsRegex },
      { "description.hi": containsRegex },
      { "description.gu": containsRegex },
    ],
  };

  const [services, schemes, categories] = await Promise.all([
    Service.find(serviceFilter)
      .select(
        "title shortDescription description slug category keywords aliases tags featured"
      )
      .populate("category", "name slug")
      .limit(12)
      .lean(),
    Scheme.find(schemeFilter)
      .select(
        "name shortDescription description slug category keywords aliases tags featured"
      )
      .populate("category", "name slug")
      .limit(10)
      .lean(),
    Category.find(categoryFilter)
      .select("name description slug displayOrder")
      .limit(6)
      .lean(),
  ]);

  const ranked = [
    ...services.map((doc) => ({
      item: mapServiceSuggestion(doc, lang),
      score: scoreSuggestion({
        titleObj: doc.title,
        descObj: doc.shortDescription || doc.description,
        keywords: doc.keywords,
        aliases: doc.aliases,
        tags: doc.tags,
        featured: doc.featured,
        typeWeight: 5,
        lang,
        containsRegex,
        prefixRegex,
      }),
    })),
    ...schemes.map((doc) => ({
      item: mapSchemeSuggestion(doc, lang),
      score: scoreSuggestion({
        titleObj: doc.name,
        descObj: doc.shortDescription || doc.description,
        keywords: doc.keywords,
        aliases: doc.aliases,
        tags: doc.tags,
        featured: doc.featured,
        typeWeight: 4,
        lang,
        containsRegex,
        prefixRegex,
      }),
    })),
    ...categories.map((doc) => ({
      item: mapCategorySuggestion(doc, lang),
      score: scoreSuggestion({
        titleObj: doc.name,
        descObj: doc.description,
        typeWeight: 2,
        lang,
        containsRegex,
        prefixRegex,
      }),
    })),
  ];

  ranked.sort(
    (a, b) =>
      b.score - a.score || a.item.title.localeCompare(b.item.title)
  );

  return ranked.slice(0, limit).map((entry) => entry.item);
}

module.exports = {
  unifiedSearch,
  getSearchSuggestions,
};
