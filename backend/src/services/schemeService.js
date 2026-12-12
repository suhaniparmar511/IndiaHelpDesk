const Scheme = require("../models/Scheme");
const Category = require("../models/Category");
const AppError = require("../utils/AppError");
const { ADMIN_ROLES } = require("../constants");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { serializeScheme } = require("./serializer");
const { recordAdminLog } = require("./adminLogService");
const { syncSingleRecord } = require("../ai/retrieval/knowledgeSyncService");

async function listSchemes({ query, lang = "en", user, raw = false }) {
  const { page, limit, skip } = parsePagination(query);
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);

  const filter = {};
  if (isAdmin && query.status) {
    filter.status = query.status;
  } else if (!isAdmin) {
    filter.status = "published";
  }

  if (isAdmin && query.verificationStatus) {
    filter.verificationStatus = query.verificationStatus;
  }

  if (query.state) {
    filter.state = new RegExp(`^${query.state.trim()}$`, "i");
  }
  if (query.department) {
    filter.department = new RegExp(
      query.department.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
  }
  if (query.audience) {
    filter.audience = new RegExp(
      `^${query.audience.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }
  if (query.schemeType) {
    filter.schemeType = query.schemeType;
  }
  if (query.featured === "true") {
    filter.featured = true;
  }

  if (query.category) {
    if (/^[a-f\d]{24}$/i.test(query.category)) {
      filter.category = query.category;
    } else {
      const cat = await Category.findOne({ slug: query.category.toLowerCase() });
      if (!cat) {
        return {
          items: [],
          pagination: buildPaginationMeta({ page, limit, total: 0 }),
        };
      }
      filter.category = cat._id;
    }
  }

  if (query.q && query.q.trim()) {
    const regex = new RegExp(query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [
      { "name.en": regex },
      { "name.hi": regex },
      { "name.gu": regex },
      { "shortDescription.en": regex },
      { "shortDescription.hi": regex },
      { "shortDescription.gu": regex },
      { keywords: regex },
      { aliases: regex },
      { tags: regex },
    ];
  }

  const sort =
    query.sort === "name_asc"
      ? { "name.en": 1 }
      : query.sort === "featured"
      ? { featured: -1, createdAt: -1 }
      : { createdAt: -1 };

  const [docs, total] = await Promise.all([
    Scheme.find(filter).populate("category").sort(sort).skip(skip).limit(limit),
    Scheme.countDocuments(filter),
  ]);

  return {
    items: docs.map((doc) => serializeScheme(doc, lang, canRaw)),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

async function getSchemeCategories({ lang = "en" }) {
  const { serializeCategory } = require("./serializer");
  const [cats, counts] = await Promise.all([
    Category.find({ status: "published" }).sort({ displayOrder: 1, createdAt: 1 }),
    Scheme.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]),
  ]);
  const countMap = new Map(counts.map((r) => [String(r._id), r.count]));
  return cats.map((doc) => {
    const obj = doc.toObject();
    obj.schemeCount = countMap.get(String(doc._id)) || 0;
    return serializeCategory(obj, lang);
  });
}

async function getFeaturedSchemes({ lang = "en", limit = 8 }) {
  const docs = await Scheme.find({ status: "published", featured: true })
    .populate("category")
    .sort({ createdAt: -1 })
    .limit(Math.min(20, Number(limit) || 8));

  return docs.map((doc) => serializeScheme(doc, lang));
}

async function getSchemesByCategorySlug({ categorySlug, query, lang = "en", user }) {
  const cat = await Category.findOne({ slug: categorySlug.toLowerCase() });
  if (!cat) {
    throw new AppError("Category not found", 404);
  }
  return listSchemes({
    query: { ...query, category: cat._id.toString() },
    lang,
    user,
  });
}

async function getSchemeBySlug({ slug, lang = "en", user, raw = false }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);
  const filter = { slug };
  if (!isAdmin) {
    filter.status = "published";
  }

  const doc = await Scheme.findOne(filter)
    .populate("category")
    .populate("officialSources");
  if (!doc) {
    throw new AppError("Scheme not found", 404);
  }
  return serializeScheme(doc, lang, canRaw);
}

async function getSchemeById({ id, lang = "en", user, raw = false }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);
  const filter = { _id: id };
  if (!isAdmin) {
    filter.status = "published";
  }

  const doc = await Scheme.findOne(filter)
    .populate("category")
    .populate("officialSources");
  if (!doc) {
    throw new AppError("Scheme not found", 404);
  }
  return serializeScheme(doc, lang, canRaw);
}

async function createScheme(data, adminUser) {
  const category = await Category.findById(data.category);
  if (!category) {
    throw new AppError("Referenced category does not exist", 400);
  }

  const doc = await Scheme.create({
    ...data,
    verificationStatus: "unverified",
    ...(data.status === "published" ? { publishedAt: new Date() } : {}),
    createdBy: adminUser._id,
    updatedBy: adminUser._id,
  });

  await recordAdminLog({
    adminId: adminUser._id,
    action: "CREATE",
    entityType: "Scheme",
    entityId: doc._id,
    description: `Created scheme '${doc.slug}'`,
  });

  await syncSingleRecord("scheme", doc._id);

  const populated = await Scheme.findById(doc._id).populate("category");
  return serializeScheme(populated, "en");
}

async function updateScheme(id, data, adminUser) {
  if (data.category) {
    const category = await Category.findById(data.category);
    if (!category) {
      throw new AppError("Referenced category does not exist", 400);
    }
  }

  const updatePayload = { ...data, updatedBy: adminUser._id };
  if (data.status === "published") {
    updatePayload.publishedAt = new Date();
  }

  const doc = await Scheme.findByIdAndUpdate(id, updatePayload, {
    returnDocument: "after",
    runValidators: true,
  }).populate("category");

  if (!doc) {
    throw new AppError("Scheme not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "UPDATE",
    entityType: "Scheme",
    entityId: doc._id,
    description: `Updated scheme '${doc.slug}'`,
  });

  await syncSingleRecord("scheme", doc._id);

  return serializeScheme(doc, "en");
}

async function updateSchemeStatus(id, status, adminUser) {
  const update = { status, updatedBy: adminUser._id };
  if (status === "published") {
    update.publishedAt = new Date();
  }

  const doc = await Scheme.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  }).populate("category");

  if (!doc) {
    throw new AppError("Scheme not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "STATUS_CHANGE",
    entityType: "Scheme",
    entityId: doc._id,
    description: `Changed scheme '${doc.slug}' status to '${status}'`,
  });

  await syncSingleRecord("scheme", doc._id);

  return serializeScheme(doc, "en");
}

async function updateSchemeVerification(id, verificationStatus, adminUser) {
  const update = {
    verificationStatus,
    updatedBy: adminUser._id,
  };
  if (verificationStatus === "verified") {
    update.lastVerifiedAt = new Date();
  }

  const doc = await Scheme.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  }).populate("category");

  if (!doc) {
    throw new AppError("Scheme not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "VERIFICATION_CHANGE",
    entityType: "Scheme",
    entityId: doc._id,
    description: `Changed scheme '${doc.slug}' verificationStatus to '${verificationStatus}'`,
  });

  await syncSingleRecord("scheme", doc._id);

  return serializeScheme(doc, "en");
}

async function deleteScheme(id, adminUser) {
  const doc = await Scheme.findByIdAndDelete(id);
  if (!doc) {
    throw new AppError("Scheme not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "DELETE",
    entityType: "Scheme",
    entityId: doc._id,
    description: `Deleted scheme '${doc.slug}'`,
  });

  await syncSingleRecord("scheme", doc._id);

  return { id: doc._id, slug: doc.slug };
}

module.exports = {
  listSchemes,
  getSchemeCategories,
  getFeaturedSchemes,
  getSchemesByCategorySlug,
  getSchemeBySlug,
  getSchemeById,
  createScheme,
  updateScheme,
  updateSchemeStatus,
  updateSchemeVerification,
  deleteScheme,
};
