const OfficialSource = require("../models/OfficialSource");
const AppError = require("../utils/AppError");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { recordAdminLog } = require("./adminLogService");
const { syncBySourceId } = require("../ai/retrieval/knowledgeSyncService");

function extractDomain(rawUrl) {
  try {
    return new URL(rawUrl).hostname.toLowerCase();
  } catch {
    return "";
  }
}

async function listSources({ query }) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.verificationStatus) {
    filter.verificationStatus = query.verificationStatus;
  }
  if (query.state) {
    filter.state = new RegExp(`^${query.state.trim()}$`, "i");
  }
  if (query.sourceType) {
    filter.sourceType = query.sourceType;
  }
  if (query.governmentLevel) {
    filter.governmentLevel = query.governmentLevel;
  }
  if (query.status) {
    filter.status = query.status;
  }
  if (query.department) {
    filter.department = new RegExp(
      query.department.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
  }
  if (query.q && query.q.trim()) {
    const regex = new RegExp(
      query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ title: regex }, { url: regex }, { domain: regex }, { department: regex }];
  }

  const [items, total] = await Promise.all([
    OfficialSource.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    OfficialSource.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

async function getSourceById(id) {
  const doc = await OfficialSource.findById(id)
    .populate("relatedServices", "slug title")
    .populate("relatedSchemes", "slug name")
    .populate("verifiedBy", "name email");

  if (!doc) {
    throw new AppError("Official source not found", 404);
  }
  return doc;
}

async function createSource(data, adminUser) {
  // Never automatically mark as verified when a URL is added
  const doc = await OfficialSource.create({
    ...data,
    domain: data.domain || extractDomain(data.url),
    verificationStatus: "unverified",
  });

  await recordAdminLog({
    adminId: adminUser._id,
    action: "CREATE",
    entityType: "OfficialSource",
    entityId: doc._id,
    description: `Added official source '${doc.title}' (${doc.url})`,
  });

  return doc;
}

async function updateSource(id, data, adminUser) {
  const update = { ...data };
  if (data.url && !data.domain) {
    update.domain = extractDomain(data.url);
  }

  const doc = await OfficialSource.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!doc) {
    throw new AppError("Official source not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "UPDATE",
    entityType: "OfficialSource",
    entityId: doc._id,
    description: `Updated official source '${doc.title}'`,
  });

  await syncBySourceId(doc._id);

  return doc;
}

async function updateSourceVerification(
  id,
  { verificationStatus, notes },
  adminUser
) {
  const update = {
    verificationStatus,
    lastCheckedAt: new Date(),
  };
  if (notes !== undefined) {
    update.notes = notes;
  }
  if (verificationStatus === "verified") {
    update.lastVerifiedAt = new Date();
    update.verifiedBy = adminUser._id;
  }

  const doc = await OfficialSource.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!doc) {
    throw new AppError("Official source not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "VERIFICATION_CHANGE",
    entityType: "OfficialSource",
    entityId: doc._id,
    description: `Set official source '${doc.title}' verificationStatus to '${verificationStatus}'`,
  });

  await syncBySourceId(doc._id);

  return doc;
}

async function deleteSource(id, adminUser) {
  const doc = await OfficialSource.findByIdAndDelete(id);
  if (!doc) {
    throw new AppError("Official source not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "DELETE",
    entityType: "OfficialSource",
    entityId: doc._id,
    description: `Deleted official source '${doc.title}'`,
  });

  await syncBySourceId(doc._id);

  return { id: doc._id };
}

module.exports = {
  listSources,
  getSourceById,
  createSource,
  updateSource,
  updateSourceVerification,
  deleteSource,
};
