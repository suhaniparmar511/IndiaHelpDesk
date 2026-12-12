const fs = require("node:fs");
const path = require("node:path");
const { connectDatabase, disconnectDatabase } = require("../../src/config/database");
const Category = require("../../src/models/Category");
const OfficialSource = require("../../src/models/OfficialSource");
const Service = require("../../src/models/Service");
const Scheme = require("../../src/models/Scheme");
const Admin = require("../../src/models/Admin");

const categoriesData = require("./categoriesData");
const officialSourcesData = require("./officialSourcesData");
const gujaratServices = require("./gujaratServicesData");
const centralServices = require("./centralServicesData");
const gujaratSchemes = require("./gujaratSchemesData");
const centralSchemes = require("./centralSchemesData");

function loadProbeMap() {
  const probePath = path.resolve(__dirname, "../source-probe-results.json");
  if (!fs.existsSync(probePath)) return new Map();
  const rows = JSON.parse(fs.readFileSync(probePath, "utf8"));
  return new Map(rows.map((r) => [r.url, r]));
}

function extractDomain(rawUrl) {
  try {
    return new URL(rawUrl).hostname.toLowerCase();
  } catch {
    return "";
  }
}

async function populateCatalog() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("Cannot populate catalog without a valid MONGODB_URI.");
    process.exit(1);
  }

  try {
    const admin = await Admin.findOne().sort({ createdAt: 1 });
    const adminId = admin ? admin._id : undefined;
    const probeMap = loadProbeMap();

    // 1. Upsert 15 Categories (idempotent by slug, preserves existing records)
    const categoryIdBySlug = new Map();
    let catCreated = 0;
    let catUpdated = 0;

    for (const cat of categoriesData) {
      let doc = await Category.findOne({ slug: cat.slug });
      if (!doc) {
        doc = await Category.create({
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          icon: cat.icon,
          displayOrder: cat.displayOrder,
          subcategories: cat.subcategories || [],
          status: "published",
        });
        catCreated += 1;
      } else {
        if (!doc.subcategories || doc.subcategories.length === 0) {
          doc.subcategories = cat.subcategories || [];
          await doc.save();
          catUpdated += 1;
        }
      }
      categoryIdBySlug.set(cat.slug, doc._id);
    }

    // 2. Populate OfficialSources (54 portals; never auto-verified)
    const sourceIdBySlug = new Map();
    const sourceProbeOkBySlug = new Map();
    let srcCreated = 0;
    let srcSkipped = 0;

    for (const src of officialSourcesData) {
      const probe = probeMap.get(src.url);
      const isOk = Boolean(probe && probe.ok);
      sourceProbeOkBySlug.set(src.slug, isOk);

      const probeNote = probe
        ? isOk
          ? `Automated probe returned HTTP ${probe.status}. Pending admin verification.`
          : `Automated probe failed (${probe.error || `HTTP ${probe.status}`}). Needs manual review.`
        : "Added via catalog import; pending admin verification.";

      let doc = await OfficialSource.findOne({
        $or: [{ slug: src.slug }, { url: src.url }],
      });

      if (!doc) {
        doc = await OfficialSource.create({
          title: src.title,
          name: { en: src.title, hi: "", gu: "" },
          slug: src.slug,
          url: src.url,
          domain: extractDomain(src.url),
          governmentLevel: src.governmentLevel,
          sourceType: src.sourceType,
          state: src.state,
          department: src.department,
          sourceCategory: src.sourceCategory,
          verificationStatus: isOk ? "pending" : "needs_review",
          status: "active",
          lastCheckedAt: new Date(),
          notes: probeNote,
        });
        srcCreated += 1;
      } else {
        srcSkipped += 1;
      }

      sourceIdBySlug.set(src.slug, doc._id);
    }

    // Helper to resolve source IDs and check if all linked portals passed probe
    const resolveSources = (slugs = []) => {
      const ids = [];
      let anyNeedsReview = false;
      for (const s of slugs) {
        const id = sourceIdBySlug.get(s);
        if (id) ids.push(id);
        if (sourceProbeOkBySlug.get(s) === false) anyNeedsReview = true;
      }
      return { ids, anyNeedsReview };
    };

    // 3. Populate Gujarat & Central Services (idempotent by slug)
    const allServices = [...gujaratServices, ...centralServices];
    let svcCreated = 0;
    let svcUpdated = 0;

    for (const svc of allServices) {
      const { ids: sourceIds, anyNeedsReview } = resolveSources(svc.sourceSlugs);
      const categoryId =
        categoryIdBySlug.get(svc.categorySlug) ||
        categoryIdBySlug.values().next().value;

      let doc = await Service.findOne({ slug: svc.slug });
      if (!doc) {
        doc = await Service.create({
          title: svc.title,
          slug: svc.slug,
          shortDescription: svc.shortDescription,
          description: svc.description,
          category: categoryId,
          subcategory: svc.subcategory || "",
          department: svc.department,
          governmentLevel: svc.governmentLevel,
          state: svc.state,
          beneficiaryGroup: svc.beneficiaryGroup || "",
          serviceType: svc.governmentLevel === "state" ? "state" : "central",
          eligibility: svc.eligibility,
          requiredDocuments: svc.requiredDocuments,
          applicationSteps: svc.applicationSteps,
          fees: svc.fees,
          processingTime: svc.processingTime,
          officialPortalName: svc.officialPortalName,
          officialApplicationUrl: svc.officialApplicationUrl,
          officialWebsite: svc.officialApplicationUrl,
          officialSources: sourceIds,
          featured: Boolean(svc.featured),
          status: "published",
          verificationStatus: anyNeedsReview ? "needs_review" : "pending",
          publishedAt: new Date(),
          ...(adminId ? { createdBy: adminId, updatedBy: adminId } : {}),
        });
        svcCreated += 1;
      } else {
        // Safely link officialSources & subcategory without overwriting admin edits
        const needsLink =
          sourceIds.length > 0 &&
          (!doc.officialSources || doc.officialSources.length === 0);
        if (needsLink || !doc.subcategory) {
          if (needsLink) doc.officialSources = sourceIds;
          if (!doc.subcategory && svc.subcategory) doc.subcategory = svc.subcategory;
          if (!doc.governmentLevel && svc.governmentLevel) {
            doc.governmentLevel = svc.governmentLevel;
          }
          await doc.save();
          svcUpdated += 1;
        }
      }

      if (sourceIds.length > 0) {
        await OfficialSource.updateMany(
          { _id: { $in: sourceIds } },
          { $addToSet: { relatedServices: doc._id } }
        );
      }
    }

    // 4. Populate Gujarat & Central Schemes (idempotent by slug)
    const allSchemes = [...gujaratSchemes, ...centralSchemes];
    let schCreated = 0;
    let schUpdated = 0;

    for (const sch of allSchemes) {
      const { ids: sourceIds, anyNeedsReview } = resolveSources(sch.sourceSlugs);
      const categoryId =
        categoryIdBySlug.get(sch.categorySlug) ||
        categoryIdBySlug.values().next().value;

      let doc = await Scheme.findOne({ slug: sch.slug });
      if (!doc) {
        doc = await Scheme.create({
          name: sch.name,
          slug: sch.slug,
          shortDescription: sch.shortDescription,
          description: sch.description,
          category: categoryId,
          department: sch.department,
          governmentLevel: sch.governmentLevel,
          state: sch.state,
          beneficiaryGroup: sch.beneficiaryGroup || "",
          schemeType: sch.schemeType || sch.governmentLevel,
          audience: sch.audience || "Students",
          benefits: sch.benefits,
          eligibility: sch.eligibility,
          requiredDocuments: sch.requiredDocuments,
          applicationProcess: sch.applicationProcess,
          officialPortalName: sch.officialPortalName,
          officialApplicationUrl: sch.officialApplicationUrl,
          officialWebsite: sch.officialApplicationUrl,
          officialSources: sourceIds,
          featured: Boolean(sch.featured),
          status: "published",
          verificationStatus: anyNeedsReview ? "needs_review" : "pending",
          publishedAt: new Date(),
          ...(adminId ? { createdBy: adminId, updatedBy: adminId } : {}),
        });
        schCreated += 1;
      } else {
        const needsLink =
          sourceIds.length > 0 &&
          (!doc.officialSources || doc.officialSources.length === 0);
        if (needsLink || !doc.beneficiaryGroup) {
          if (needsLink) doc.officialSources = sourceIds;
          if (!doc.beneficiaryGroup && sch.beneficiaryGroup) {
            doc.beneficiaryGroup = sch.beneficiaryGroup;
          }
          if (!doc.governmentLevel && sch.governmentLevel) {
            doc.governmentLevel = sch.governmentLevel;
          }
          await doc.save();
          schUpdated += 1;
        }
      }

      if (sourceIds.length > 0) {
        await OfficialSource.updateMany(
          { _id: { $in: sourceIds } },
          { $addToSet: { relatedSchemes: doc._id } }
        );
      }
    }

    // Final database totals
    const totals = {
      categories: await Category.countDocuments(),
      officialSources: await OfficialSource.countDocuments(),
      pendingSources: await OfficialSource.countDocuments({ verificationStatus: "pending" }),
      needsReviewSources: await OfficialSource.countDocuments({ verificationStatus: "needs_review" }),
      verifiedSources: await OfficialSource.countDocuments({ verificationStatus: "verified" }),
      services: await Service.countDocuments(),
      gujaratServices: await Service.countDocuments({ state: "Gujarat" }),
      centralServices: await Service.countDocuments({ governmentLevel: "central" }),
      schemes: await Scheme.countDocuments(),
      gujaratSchemes: await Scheme.countDocuments({ state: "Gujarat" }),
      centralSchemes: await Scheme.countDocuments({ governmentLevel: "central" }),
    };

    console.log("Catalog import summary:", {
      categories: { created: catCreated, updated: catUpdated },
      officialSources: { created: srcCreated, skipped: srcSkipped },
      services: { created: svcCreated, updated: svcUpdated },
      schemes: { created: schCreated, updated: schUpdated },
      totals,
    });
  } finally {
    await disconnectDatabase();
  }
}

populateCatalog().catch((err) => {
  console.error("Catalog population failed:", err);
  process.exit(1);
});
