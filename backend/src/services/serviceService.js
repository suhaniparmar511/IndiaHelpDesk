const Service = require("../models/Service");
const Category = require("../models/Category");
const AppError = require("../utils/AppError");
const { ADMIN_ROLES } = require("../constants");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { serializeService } = require("./serializer");
const { recordAdminLog } = require("./adminLogService");
const { syncSingleRecord } = require("../ai/retrieval/knowledgeSyncService");

function buildSort(sortParam) {
  switch (sortParam) {
    case "oldest":
      return { createdAt: 1 };
    case "title_asc":
      return { "title.en": 1 };
    case "title_desc":
      return { "title.en": -1 };
    case "featured":
      return { featured: -1, createdAt: -1 };
    default:
      return { createdAt: -1 };
  }
}

async function listServices({ query, lang = "en", user, raw = false }) {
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
    const stateVal = query.state.trim();
    const stateRegex = new RegExp(
      `^${stateVal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
    if (query.includeCentral === "true" && stateVal.toLowerCase() !== "all india") {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { state: stateRegex },
          { unionTerritory: stateRegex },
          { governmentLevel: "central" },
          { state: /^all india$/i },
        ],
      });
    } else {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ state: stateRegex }, { unionTerritory: stateRegex }],
      });
    }
  }
  if (query.district) {
    filter.district = new RegExp(
      query.district.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
  }
  if (query.subcategory) {
    filter.subcategory = new RegExp(
      `^${query.subcategory.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }
  if (query.governmentLevel) {
    filter.governmentLevel = query.governmentLevel.trim().toLowerCase();
  }
  if (query.department) {
    filter.department = new RegExp(
      query.department.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
  }
  if (query.serviceType) {
    filter.serviceType = query.serviceType;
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
      { "title.en": regex },
      { "title.hi": regex },
      { "title.gu": regex },
      { "shortDescription.en": regex },
      { "shortDescription.hi": regex },
      { "shortDescription.gu": regex },
      { keywords: regex },
      { aliases: regex },
      { tags: regex },
    ];
  }

  const [docs, total] = await Promise.all([
    Service.find(filter)
      .populate("category")
      .sort(buildSort(query.sort))
      .skip(skip)
      .limit(limit),
    Service.countDocuments(filter),
  ]);

  return {
    items: docs.map((doc) => serializeService(doc, lang, canRaw)),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

async function getServiceCategories({ lang = "en" }) {
  const { serializeCategory } = require("./serializer");
  const [cats, counts] = await Promise.all([
    Category.find({ status: "published" }).sort({ displayOrder: 1, createdAt: 1 }),
    Service.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]),
  ]);
  const countMap = new Map(counts.map((r) => [String(r._id), r.count]));
  return cats.map((doc) => {
    const obj = doc.toObject();
    obj.serviceCount = countMap.get(String(doc._id)) || 0;
    return serializeCategory(obj, lang);
  });
}

async function getFeaturedServices({ lang = "en", limit = 8 }) {
  const docs = await Service.find({ status: "published", featured: true })
    .populate("category")
    .sort({ createdAt: -1 })
    .limit(Math.min(20, Number(limit) || 8));

  return docs.map((doc) => serializeService(doc, lang));
}

async function getServicesByCategorySlug({ categorySlug, query, lang = "en", user }) {
  const cat = await Category.findOne({ slug: categorySlug.toLowerCase() });
  if (!cat) {
    throw new AppError("Category not found", 404);
  }
  return listServices({
    query: { ...query, category: cat._id.toString() },
    lang,
    user,
  });
}

async function getServiceBySlug({ slug, lang = "en", user, raw = false }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);
  const filter = { slug };
  if (!isAdmin) {
    filter.status = "published";
  }

  const doc = await Service.findOne(filter)
    .populate("category")
    .populate("officialSources");
  if (!doc) {
    throw new AppError("Service not found", 404);
  }
  return serializeService(doc, lang, canRaw);
}

async function getServiceById({ id, lang = "en", user, raw = false }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);
  const filter = { _id: id };
  if (!isAdmin) {
    filter.status = "published";
  }

  const doc = await Service.findOne(filter)
    .populate("category")
    .populate("officialSources");
  if (!doc) {
    throw new AppError("Service not found", 404);
  }
  return serializeService(doc, lang, canRaw);
}

async function createService(data, adminUser) {
  const category = await Category.findById(data.category);
  if (!category) {
    throw new AppError("Referenced category does not exist", 400);
  }

  const doc = await Service.create({
    ...data,
    verificationStatus: "unverified",
    ...(data.status === "published" ? { publishedAt: new Date() } : {}),
    createdBy: adminUser._id,
    updatedBy: adminUser._id,
  });

  await recordAdminLog({
    adminId: adminUser._id,
    action: "CREATE",
    entityType: "Service",
    entityId: doc._id,
    description: `Created service '${doc.slug}'`,
  });

  await syncSingleRecord("service", doc._id);

  const populated = await Service.findById(doc._id).populate("category");
  return serializeService(populated, "en");
}

async function updateService(id, data, adminUser) {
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

  const doc = await Service.findByIdAndUpdate(id, updatePayload, {
    returnDocument: "after",
    runValidators: true,
  }).populate("category");

  if (!doc) {
    throw new AppError("Service not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "UPDATE",
    entityType: "Service",
    entityId: doc._id,
    description: `Updated service '${doc.slug}'`,
  });

  await syncSingleRecord("service", doc._id);

  return serializeService(doc, "en");
}

async function updateServiceStatus(id, status, adminUser) {
  const update = { status, updatedBy: adminUser._id };
  if (status === "published") {
    update.publishedAt = new Date();
  }

  const doc = await Service.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  }).populate("category");

  if (!doc) {
    throw new AppError("Service not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "STATUS_CHANGE",
    entityType: "Service",
    entityId: doc._id,
    description: `Changed service '${doc.slug}' status to '${status}'`,
  });

  await syncSingleRecord("service", doc._id);

  return serializeService(doc, "en");
}

async function updateServiceVerification(id, verificationStatus, adminUser) {
  const update = {
    verificationStatus,
    updatedBy: adminUser._id,
  };
  if (verificationStatus === "verified") {
    update.lastVerifiedAt = new Date();
  }

  const doc = await Service.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  }).populate("category");

  if (!doc) {
    throw new AppError("Service not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "VERIFICATION_CHANGE",
    entityType: "Service",
    entityId: doc._id,
    description: `Changed service '${doc.slug}' verificationStatus to '${verificationStatus}'`,
  });

  await syncSingleRecord("service", doc._id);

  return serializeService(doc, "en");
}

async function deleteService(id, adminUser) {
  const doc = await Service.findByIdAndDelete(id);
  if (!doc) {
    throw new AppError("Service not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "DELETE",
    entityType: "Service",
    entityId: doc._id,
    description: `Deleted service '${doc.slug}'`,
  });

  await syncSingleRecord("service", doc._id);

  return { id: doc._id, slug: doc.slug };
}

async function bulkImportServices({ items = [], dryRun = false }, adminUser) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError("Import payload must contain a non-empty items array", 400);
  }
  if (items.length > 200) {
    throw new AppError("Bulk import is limited to 200 items per batch", 400);
  }

  const categories = await Category.find().select("_id slug").lean();
  const catBySlug = new Map(categories.map((c) => [c.slug, c._id]));
  const catById = new Map(categories.map((c) => [String(c._id), c._id]));

  const existingSlugs = new Set(
    (await Service.find().select("slug").lean()).map((s) => s.slug)
  );
  const seenSlugs = new Set();

  const errors = [];
  const validRecords = [];

  for (let i = 0; i < items.length; i += 1) {
    const row = items[i] || {};
    const rowNum = i + 1;
    const titleEn =
      typeof row.title === "string"
        ? row.title.trim()
        : (row.title && row.title.en && String(row.title.en).trim()) || "";
    const slug = String(row.slug || "")
      .trim()
      .toLowerCase();

    if (!titleEn) {
      errors.push({ row: rowNum, slug, error: "Missing required title.en" });
      continue;
    }
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      errors.push({
        row: rowNum,
        slug,
        error: "Invalid or missing slug (use lowercase letters, numbers, hyphens)",
      });
      continue;
    }
    if (existingSlugs.has(slug) || seenSlugs.has(slug)) {
      errors.push({ row: rowNum, slug, error: `Duplicate slug '${slug}'` });
      continue;
    }

    const catInput = String(row.categorySlug || row.category || "").trim();
    const resolvedCategoryId =
      catBySlug.get(catInput.toLowerCase()) || catById.get(catInput);
    if (!resolvedCategoryId) {
      errors.push({
        row: rowNum,
        slug,
        error: `Unknown category '${catInput}'`,
      });
      continue;
    }

    const appUrl = String(row.officialApplicationUrl || "").trim();
    if (appUrl && !/^https?:\/\/.+/i.test(appUrl)) {
      errors.push({
        row: rowNum,
        slug,
        error: `Invalid officialApplicationUrl '${appUrl}'`,
      });
      continue;
    }

    seenSlugs.add(slug);
    validRecords.push({
      title:
        typeof row.title === "object" && row.title !== null
          ? row.title
          : { en: titleEn },
      slug,
      shortDescription:
        typeof row.shortDescription === "object" && row.shortDescription !== null
          ? row.shortDescription
          : { en: String(row.shortDescription || "").trim() },
      description:
        typeof row.description === "object" && row.description !== null
          ? row.description
          : { en: String(row.description || "").trim() },
      category: resolvedCategoryId,
      subcategory: String(row.subcategory || "").trim(),
      department: String(row.department || "").trim(),
      ministry: String(row.ministry || "").trim(),
      governmentLevel: ["central", "state", "ut", "district", "local"].includes(
        row.governmentLevel
      )
        ? row.governmentLevel
        : "central",
      state: String(row.state || "All India").trim(),
      unionTerritory: String(row.unionTerritory || "").trim(),
      district: String(row.district || "").trim(),
      officialPortalName: String(row.officialPortalName || "").trim(),
      officialApplicationUrl: appUrl,
      officialWebsite: String(row.officialWebsite || appUrl).trim(),
      keywords: Array.isArray(row.keywords) ? row.keywords : [],
      // Never auto-publish unverified bulk-imported records
      status: "draft",
      verificationStatus: "unverified",
      createdBy: adminUser._id,
      updatedBy: adminUser._id,
    });
  }

  if (dryRun) {
    return {
      dryRun: true,
      totalRows: items.length,
      validCount: validRecords.length,
      errorCount: errors.length,
      errors,
      preview: validRecords.slice(0, 10).map((r) => ({
        slug: r.slug,
        title: r.title.en,
        state: r.state,
        governmentLevel: r.governmentLevel,
        status: r.status,
      })),
    };
  }

  let createdCount = 0;
  if (validRecords.length > 0) {
    const inserted = await Service.insertMany(validRecords, { ordered: false });
    createdCount = inserted.length;
    await recordAdminLog({
      adminId: adminUser._id,
      action: "CREATE",
      entityType: "Service",
      description: `Bulk imported ${createdCount} draft service(s)`,
    });
  }

  return {
    dryRun: false,
    totalRows: items.length,
    createdCount,
    errorCount: errors.length,
    errors,
  };
}

module.exports = {
  listServices,
  getServiceCategories,
  getFeaturedServices,
  getServicesByCategorySlug,
  getServiceBySlug,
  getServiceById,
  createService,
  updateService,
  updateServiceStatus,
  updateServiceVerification,
  deleteService,
  bulkImportServices,
};
