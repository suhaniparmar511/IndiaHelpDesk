const Service = require("../models/Service");
const Scheme = require("../models/Scheme");
const Category = require("../models/Category");
const ServiceGuide = require("../models/ServiceGuide");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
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

module.exports = {
  unifiedSearch,
};
