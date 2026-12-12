const Service = require("../../models/Service");
const Scheme = require("../../models/Scheme");
const Category = require("../../models/Category");
const OfficialSource = require("../../models/OfficialSource");
const KnowledgeDocument = require("../../models/KnowledgeDocument");
const AiConfig = require("../../models/AiConfig");
const { generateEmbedding } = require("../embeddings/provider");

function buildSearchableText(contentType, doc) {
  const titleObj = contentType === "service" ? doc.title : doc.name;
  const parts = [
    titleObj?.en,
    titleObj?.hi,
    titleObj?.gu,
    doc.slug,
    doc.shortDescription?.en,
    doc.shortDescription?.hi,
    doc.shortDescription?.gu,
    doc.description?.en,
    doc.description?.hi,
    doc.description?.gu,
    doc.department,
    doc.state,
    doc.beneficiaryGroup,
    doc.audience,
    doc.subcategory,
    doc.category?.name?.en,
    doc.category?.name?.hi,
    doc.category?.name?.gu,
    doc.eligibility?.en,
    doc.eligibility?.hi,
    doc.eligibility?.gu,
    doc.benefits?.en,
    doc.benefits?.hi,
    doc.benefits?.gu,
    ...(doc.requiredDocuments?.en || []),
    ...(doc.requiredDocuments?.hi || []),
    ...(doc.requiredDocuments?.gu || []),
    ...(doc.tags || []),
    ...(doc.keywords || []),
    ...(doc.aliases || []),
  ];

  return parts.filter(Boolean).join(" | ");
}

function mapSources(sources = []) {
  return (sources || [])
    .filter((s) => s && typeof s === "object" && s.url)
    .map((s) => ({
      id: s._id,
      title: s.title || s.domain || "Official Portal",
      url: s.url,
      domain: s.domain || "",
      verificationStatus: s.verificationStatus || "unverified",
      lastVerifiedAt: s.lastVerifiedAt || null,
    }));
}

async function syncSingleRecord(contentType, id) {
  const Model = contentType === "service" ? Service : Scheme;
  const doc = await Model.findById(id)
    .populate("category")
    .populate("officialSources");

  // Exclude draft, archived, or deleted records from public AI retrieval
  if (!doc || doc.status !== "published") {
    await KnowledgeDocument.deleteOne({ contentType, contentId: id });
    return { action: "removed", contentType, contentId: id };
  }

  const titleObj = contentType === "service" ? doc.title : doc.name;
  const searchableText = buildSearchableText(contentType, doc);

  const structuredPayload =
    contentType === "service"
      ? {
          shortDescription: doc.shortDescription,
          description: doc.description,
          eligibility: doc.eligibility,
          whoCanApply: doc.whoCanApply,
          requiredDocuments: doc.requiredDocuments,
          optionalDocuments: doc.optionalDocuments,
          applicationSteps: doc.applicationSteps,
          fees: doc.fees,
          processingTime: doc.processingTime,
          officialApplicationUrl: doc.officialApplicationUrl || doc.officialWebsite,
          officialPortalName: doc.officialPortalName,
        }
      : {
          shortDescription: doc.shortDescription,
          description: doc.description,
          benefits: doc.benefits,
          financialAssistance: doc.financialAssistance,
          eligibility: doc.eligibility,
          requiredDocuments: doc.requiredDocuments,
          applicationSteps: doc.applicationProcess,
          importantDates: doc.importantDates,
          lastDate: doc.lastDate,
          audience: doc.audience,
          officialApplicationUrl: doc.officialApplicationUrl || doc.officialWebsite,
          officialPortalName: doc.officialPortalName,
        };

  let embedding = [];
  let embeddingModel = "";
  let syncStatus = "indexed";
  let syncError = "";

  try {
    const embedded = await generateEmbedding(searchableText);
    if (embedded) {
      embedding = embedded.values;
      embeddingModel = embedded.model;
    }
  } catch (err) {
    syncStatus = "failed";
    syncError = err.message || "Embedding generation failed";
  }

  await KnowledgeDocument.findOneAndUpdate(
    { contentType, contentId: doc._id },
    {
      contentId: doc._id,
      contentType,
      slug: doc.slug,
      title: {
        en: titleObj?.en || "",
        hi: titleObj?.hi || "",
        gu: titleObj?.gu || "",
      },
      category: {
        id: doc.category?._id || null,
        slug: doc.category?.slug || "",
        name: {
          en: doc.category?.name?.en || "",
          hi: doc.category?.name?.hi || "",
          gu: doc.category?.name?.gu || "",
        },
      },
      department: doc.department || "",
      governmentLevel:
        doc.governmentLevel ||
        (doc.serviceType === "state" || doc.schemeType === "state"
          ? "state"
          : "central"),
      state: doc.state || "All India",
      beneficiaryGroup: doc.beneficiaryGroup || doc.audience || "",
      searchableText,
      structuredPayload,
      officialSources: mapSources(doc.officialSources),
      verificationStatus: doc.verificationStatus || "unverified",
      lastVerifiedAt: doc.lastVerifiedAt || null,
      embedding,
      embeddingModel,
      syncStatus,
      syncError,
      lastIndexedAt: new Date(),
    },
    { upsert: true, returnDocument: "after" }
  );

  return { action: "indexed", contentType, contentId: doc._id, syncStatus };
}

async function syncBySourceId(sourceId) {
  const [services, schemes] = await Promise.all([
    Service.find({ officialSources: sourceId }).select("_id"),
    Scheme.find({ officialSources: sourceId }).select("_id"),
  ]);

  await Promise.all([
    ...services.map((s) => syncSingleRecord("service", s._id)),
    ...schemes.map((sc) => syncSingleRecord("scheme", sc._id)),
  ]);
}

async function reindexAll({ onlyPending = false } = {}) {
  const [publishedServices, publishedSchemes] = await Promise.all([
    Service.find({ status: "published" }).select("_id"),
    Scheme.find({ status: "published" }).select("_id"),
  ]);

  const publishedServiceIds = publishedServices.map((s) => s._id);
  const publishedSchemeIds = publishedSchemes.map((s) => s._id);

  // Remove any KnowledgeDocument that is no longer published
  await KnowledgeDocument.deleteMany({
    $or: [
      { contentType: "service", contentId: { $nin: publishedServiceIds } },
      { contentType: "scheme", contentId: { $nin: publishedSchemeIds } },
    ],
  });

  let servicesToSync = publishedServiceIds;
  let schemesToSync = publishedSchemeIds;

  if (onlyPending) {
    const indexedDocs = await KnowledgeDocument.find({ syncStatus: "indexed" }).select(
      "contentType contentId"
    );
    const indexedSvcSet = new Set(
      indexedDocs
        .filter((d) => d.contentType === "service")
        .map((d) => String(d.contentId))
    );
    const indexedSchSet = new Set(
      indexedDocs
        .filter((d) => d.contentType === "scheme")
        .map((d) => String(d.contentId))
    );
    servicesToSync = publishedServiceIds.filter(
      (id) => !indexedSvcSet.has(String(id))
    );
    schemesToSync = publishedSchemeIds.filter(
      (id) => !indexedSchSet.has(String(id))
    );
  }

  let indexed = 0;
  let failed = 0;

  for (const id of servicesToSync) {
    const res = await syncSingleRecord("service", id);
    if (res.syncStatus === "failed") failed += 1;
    else indexed += 1;
  }

  for (const id of schemesToSync) {
    const res = await syncSingleRecord("scheme", id);
    if (res.syncStatus === "failed") failed += 1;
    else indexed += 1;
  }

  await AiConfig.findOneAndUpdate(
    { key: "default" },
    { lastSyncedAt: new Date() },
    { upsert: true }
  );

  return {
    indexed,
    failed,
    totalPublishedServices: publishedServiceIds.length,
    totalPublishedSchemes: publishedSchemeIds.length,
  };
}

async function getAiStats() {
  const [
    indexedServices,
    indexedSchemes,
    publishedServices,
    publishedSchemes,
    indexedSources,
    pendingIndexCount,
    failedIndexCount,
    config,
  ] = await Promise.all([
    KnowledgeDocument.countDocuments({ contentType: "service", syncStatus: "indexed" }),
    KnowledgeDocument.countDocuments({ contentType: "scheme", syncStatus: "indexed" }),
    Service.countDocuments({ status: "published" }),
    Scheme.countDocuments({ status: "published" }),
    OfficialSource.countDocuments({ status: "active" }),
    KnowledgeDocument.countDocuments({ syncStatus: "pending" }),
    KnowledgeDocument.countDocuments({ syncStatus: "failed" }),
    AiConfig.findOne({ key: "default" }).lean(),
  ]);

  const unindexedPublished = Math.max(
    0,
    publishedServices + publishedSchemes - (indexedServices + indexedSchemes)
  );

  return {
    indexedServices,
    indexedSchemes,
    indexedOfficialSources: indexedSources,
    pendingRecords: pendingIndexCount + unindexedPublished,
    failedRecords: failedIndexCount,
    lastSyncedAt: config?.lastSyncedAt || null,
    totalRequests: config?.totalRequests || 0,
    estimatedTokensUsed: config?.estimatedTokensUsed || 0,
  };
}

async function getIndexStatusList({ page = 1, limit = 20, syncStatus } = {}) {
  const filter = {};
  if (syncStatus) filter.syncStatus = syncStatus;
  const skip = (Math.max(1, page) - 1) * limit;

  const [items, total] = await Promise.all([
    KnowledgeDocument.find(filter)
      .select(
        "contentType contentId slug title state governmentLevel verificationStatus syncStatus syncError lastIndexedAt embeddingModel"
      )
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    KnowledgeDocument.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

module.exports = {
  syncSingleRecord,
  syncBySourceId,
  reindexAll,
  getAiStats,
  getIndexStatusList,
};
