const ServiceGuide = require("../models/ServiceGuide");
const Service = require("../models/Service");
const AppError = require("../utils/AppError");
const { ADMIN_ROLES } = require("../constants");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { serializeGuide } = require("./serializer");
const { recordAdminLog } = require("./adminLogService");

async function listGuides({ query, lang = "en", user, raw = false }) {
  const { page, limit, skip } = parsePagination(query);
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);

  const filter = {};
  if (isAdmin && query.status) {
    filter.status = query.status;
  } else if (!isAdmin) {
    filter.status = "published";
  }

  if (query.language) {
    filter.language = query.language;
  }
  if (query.service) {
    filter.service = query.service;
  }
  if (query.q && query.q.trim()) {
    const regex = new RegExp(
      query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [
      { "title.en": regex },
      { "title.hi": regex },
      { "title.gu": regex },
      { slug: regex },
    ];
  }

  const [docs, total] = await Promise.all([
    ServiceGuide.find(filter)
      .populate("service", "title slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ServiceGuide.countDocuments(filter),
  ]);

  return {
    items: docs.map((doc) => serializeGuide(doc, lang, canRaw)),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

async function getGuideBySlug({ slug, lang = "en", user, raw = false }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);
  const filter = { slug };
  if (!isAdmin) {
    filter.status = "published";
  }

  const doc = await ServiceGuide.findOne(filter).populate("service");
  if (!doc) {
    throw new AppError("Service guide not found", 404);
  }
  return serializeGuide(doc, lang, canRaw);
}

async function getGuideById({ id, lang = "en", user, raw = false }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);
  const filter = { _id: id };
  if (!isAdmin) {
    filter.status = "published";
  }

  const doc = await ServiceGuide.findOne(filter).populate("service");
  if (!doc) {
    throw new AppError("Service guide not found", 404);
  }
  return serializeGuide(doc, lang, canRaw);
}

async function getGuidesByServiceId({ serviceId, lang = "en", user, raw = false }) {
  const isAdmin = user && ADMIN_ROLES.includes(user.role);
  const canRaw = Boolean(isAdmin && raw);
  const filter = { service: serviceId };
  if (!isAdmin) {
    filter.status = "published";
  }

  const docs = await ServiceGuide.find(filter).sort({ createdAt: -1 });
  return docs.map((doc) => serializeGuide(doc, lang, canRaw));
}

async function createGuide(data, adminUser) {
  const service = await Service.findById(data.service);
  if (!service) {
    throw new AppError("Referenced service does not exist", 400);
  }

  const doc = await ServiceGuide.create({
    ...data,
    createdBy: adminUser._id,
    updatedBy: adminUser._id,
  });

  await recordAdminLog({
    adminId: adminUser._id,
    action: "CREATE",
    entityType: "ServiceGuide",
    entityId: doc._id,
    description: `Created guide '${doc.slug}'`,
  });

  return serializeGuide(doc, "en");
}

async function updateGuide(id, data, adminUser) {
  const doc = await ServiceGuide.findByIdAndUpdate(
    id,
    { ...data, updatedBy: adminUser._id },
    { returnDocument: "after", runValidators: true }
  );
  if (!doc) {
    throw new AppError("Service guide not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "UPDATE",
    entityType: "ServiceGuide",
    entityId: doc._id,
    description: `Updated guide '${doc.slug}'`,
  });

  return serializeGuide(doc, "en");
}

async function deleteGuide(id, adminUser) {
  const doc = await ServiceGuide.findByIdAndDelete(id);
  if (!doc) {
    throw new AppError("Service guide not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "DELETE",
    entityType: "ServiceGuide",
    entityId: doc._id,
    description: `Deleted guide '${doc.slug}'`,
  });

  return { id: doc._id, slug: doc.slug };
}

module.exports = {
  listGuides,
  getGuideBySlug,
  getGuideById,
  getGuidesByServiceId,
  createGuide,
  updateGuide,
  deleteGuide,
};
