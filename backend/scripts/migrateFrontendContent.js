const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require(path.resolve(
  __dirname,
  "../../frontend/node_modules/typescript"
));
const { connectDatabase, disconnectDatabase } = require("../src/config/database");
const Category = require("../src/models/Category");
const Service = require("../src/models/Service");
const Scheme = require("../src/models/Scheme");
const Admin = require("../src/models/Admin");

const FRONTEND_DATA_DIR = path.resolve(__dirname, "../../frontend/src/data");

function loadTsModule(filename, extraRequires = {}) {
  const fullPath = path.join(FRONTEND_DATA_DIR, filename);
  const source = fs.readFileSync(fullPath, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;

  const moduleObj = { exports: {} };
  const sandbox = {
    module: moduleObj,
    exports: moduleObj.exports,
    require: (id) => {
      if (extraRequires[id]) return extraRequires[id];
      return {};
    },
  };
  vm.runInNewContext(transpiled, sandbox, { filename: fullPath });
  return moduleObj.exports;
}

function mapAudienceCategorySlug(audience) {
  switch (audience) {
    case "Students":
      return "education-and-scholarships";
    case "Health":
      return "health-and-welfare";
    case "Employment":
      return "jobs-and-employment";
    case "Housing":
      return "land-and-property";
    default:
      return "government-schemes";
  }
}

async function migrateFrontendContent() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error("Cannot migrate content without a valid MONGODB_URI.");
    process.exit(1);
  }

  try {
    const categoriesMod = loadTsModule("categories.ts");
    const servicesMod = loadTsModule("services.ts");
    const schemesMod = loadTsModule("schemes.ts");
    const localizedMod = loadTsModule("localizedContent.ts");

    const { CATEGORIES } = categoriesMod;
    const { SERVICES } = servicesMod;
    const { SCHEMES } = schemesMod;
    const { getLocalizedCategory, getLocalizedService, getLocalizedScheme } =
      localizedMod;

    const admin = await Admin.findOne().sort({ createdAt: 1 });
    const adminId = admin ? admin._id : undefined;

    // 1. Migrate Categories (idempotent by slug)
    const categoryIdBySlug = new Map();
    let catCreated = 0;
    let catSkipped = 0;

    for (let i = 0; i < CATEGORIES.length; i += 1) {
      const catEn = CATEGORIES[i];
      const existing = await Category.findOne({ slug: catEn.slug });
      if (existing) {
        categoryIdBySlug.set(catEn.slug, existing._id);
        catSkipped += 1;
        continue;
      }

      const catHi = getLocalizedCategory(catEn, "hi");
      const catGu = getLocalizedCategory(catEn, "gu");

      const created = await Category.create({
        name: {
          en: catEn.name,
          hi: catHi.name !== catEn.name ? catHi.name : "",
          gu: catGu.name !== catEn.name ? catGu.name : "",
        },
        slug: catEn.slug,
        description: {
          en: catEn.description,
          hi: catHi.description !== catEn.description ? catHi.description : "",
          gu: catGu.description !== catEn.description ? catGu.description : "",
        },
        icon: catEn.iconName || "Folder",
        displayOrder: i,
        status: "published",
      });

      categoryIdBySlug.set(catEn.slug, created._id);
      catCreated += 1;
    }

    // 2. Migrate Services (idempotent by slug)
    let svcCreated = 0;
    let svcSkipped = 0;

    for (const svcEn of SERVICES) {
      const existing = await Service.findOne({ slug: svcEn.slug });
      if (existing) {
        svcSkipped += 1;
        continue;
      }

      const svcHi = getLocalizedService(svcEn, "hi");
      const svcGu = getLocalizedService(svcEn, "gu");
      const categoryId =
        categoryIdBySlug.get(svcEn.categorySlug) ||
        categoryIdBySlug.values().next().value;

      const formatSteps = (steps) =>
        (steps || []).map((st) => `${st.title}: ${st.description}`);

      const faqCount = (svcEn.faqs || []).length;
      const faqs = Array.from({ length: faqCount }, (_, idx) => {
        const qEn = svcEn.faqs[idx]?.question || "";
        const aEn = svcEn.faqs[idx]?.answer || "";
        const qHi = svcHi.faqs?.[idx]?.question || "";
        const aHi = svcHi.faqs?.[idx]?.answer || "";
        const qGu = svcGu.faqs?.[idx]?.question || "";
        const aGu = svcGu.faqs?.[idx]?.answer || "";
        return {
          question: {
            en: qEn,
            hi: qHi !== qEn ? qHi : "",
            gu: qGu !== qEn ? qGu : "",
          },
          answer: {
            en: aEn,
            hi: aHi !== aEn ? aHi : "",
            gu: aGu !== aEn ? aGu : "",
          },
        };
      });

      await Service.create({
        title: {
          en: svcEn.title,
          hi: svcHi.title !== svcEn.title ? svcHi.title : "",
          gu: svcGu.title !== svcEn.title ? svcGu.title : "",
        },
        slug: svcEn.slug,
        shortDescription: {
          en: svcEn.shortDescription,
          hi:
            svcHi.shortDescription !== svcEn.shortDescription
              ? svcHi.shortDescription
              : "",
          gu:
            svcGu.shortDescription !== svcEn.shortDescription
              ? svcGu.shortDescription
              : "",
        },
        description: {
          en: svcEn.overview,
          hi: svcHi.overview !== svcEn.overview ? svcHi.overview : "",
          gu: svcGu.overview !== svcEn.overview ? svcGu.overview : "",
        },
        category: categoryId,
        department: svcEn.department,
        state: svcEn.state,
        serviceType: svcEn.level || "central",
        eligibility: {
          en: (svcEn.eligibilityConditions || []).join("; "),
          hi: (svcHi.eligibilityConditions || []).join("; "),
          gu: (svcGu.eligibilityConditions || []).join("; "),
        },
        whoCanApply: {
          en: svcEn.whoCanApply || [],
          hi: svcHi.whoCanApply || [],
          gu: svcGu.whoCanApply || [],
        },
        requiredDocuments: {
          en: svcEn.requiredDocuments || [],
          hi: svcHi.requiredDocuments || [],
          gu: svcGu.requiredDocuments || [],
        },
        optionalDocuments: {
          en: svcEn.optionalDocuments || [],
          hi: svcHi.optionalDocuments || [],
          gu: svcGu.optionalDocuments || [],
        },
        applicationSteps: {
          en: formatSteps(svcEn.steps),
          hi: formatSteps(svcHi.steps),
          gu: formatSteps(svcGu.steps),
        },
        fees: {
          en: svcEn.applicationFees || "",
          hi:
            svcHi.applicationFees !== svcEn.applicationFees
              ? svcHi.applicationFees
              : "",
          gu:
            svcGu.applicationFees !== svcEn.applicationFees
              ? svcGu.applicationFees
              : "",
        },
        processingTime: {
          en: svcEn.processingTime || "",
          hi:
            svcHi.processingTime !== svcEn.processingTime
              ? svcHi.processingTime
              : "",
          gu:
            svcGu.processingTime !== svcEn.processingTime
              ? svcGu.processingTime
              : "",
        },
        trackingGuide: {
          en: svcEn.trackingGuide || "",
          hi:
            svcHi.trackingGuide !== svcEn.trackingGuide
              ? svcHi.trackingGuide
              : "",
          gu:
            svcGu.trackingGuide !== svcEn.trackingGuide
              ? svcGu.trackingGuide
              : "",
        },
        faqs,
        officialPortalName: svcEn.officialPortalName || "",
        officialApplicationUrl: svcEn.officialUrl || "",
        officialWebsite: svcEn.officialUrl || "",
        tags: [svcEn.categorySlug, svcEn.state.toLowerCase()],
        keywords: [svcEn.title.toLowerCase(), svcEn.department.toLowerCase()],
        featured: true,
        status: "published",
        verificationStatus: "unverified",
        publishedAt: new Date(),
        ...(adminId ? { createdBy: adminId, updatedBy: adminId } : {}),
      });

      svcCreated += 1;
    }

    // 3. Migrate Schemes (idempotent by slug)
    let schCreated = 0;
    let schSkipped = 0;

    for (const schEn of SCHEMES) {
      const existing = await Scheme.findOne({ slug: schEn.slug });
      if (existing) {
        schSkipped += 1;
        continue;
      }

      const schHi = getLocalizedScheme(schEn, "hi");
      const schGu = getLocalizedScheme(schEn, "gu");
      const targetCatSlug = mapAudienceCategorySlug(schEn.audience);
      const categoryId =
        categoryIdBySlug.get(targetCatSlug) ||
        categoryIdBySlug.get("government-schemes") ||
        categoryIdBySlug.values().next().value;

      await Scheme.create({
        name: {
          en: schEn.title,
          hi: schHi.title !== schEn.title ? schHi.title : "",
          gu: schGu.title !== schEn.title ? schGu.title : "",
        },
        slug: schEn.slug,
        shortDescription: {
          en: schEn.shortBenefit,
          hi:
            schHi.shortBenefit !== schEn.shortBenefit
              ? schHi.shortBenefit
              : "",
          gu:
            schGu.shortBenefit !== schEn.shortBenefit
              ? schGu.shortBenefit
              : "",
        },
        description: {
          en: schEn.overview,
          hi: schHi.overview !== schEn.overview ? schHi.overview : "",
          gu: schGu.overview !== schEn.overview ? schGu.overview : "",
        },
        category: categoryId,
        department: schEn.ministry,
        state: schEn.state,
        schemeType: schEn.level || "central",
        audience: schEn.audience,
        benefits: {
          en: (schEn.benefits || []).join("; "),
          hi: (schHi.benefits || []).join("; "),
          gu: (schGu.benefits || []).join("; "),
        },
        eligibility: {
          en: (schEn.eligibilityCriteria || []).join("; "),
          hi: (schHi.eligibilityCriteria || []).join("; "),
          gu: (schGu.eligibilityCriteria || []).join("; "),
        },
        importantDates: {
          en: schEn.importantDates || "",
          hi:
            schHi.importantDates !== schEn.importantDates
              ? schHi.importantDates
              : "",
          gu:
            schGu.importantDates !== schEn.importantDates
              ? schGu.importantDates
              : "",
        },
        requiredDocuments: {
          en: schEn.requiredDocuments || [],
          hi: schHi.requiredDocuments || [],
          gu: schGu.requiredDocuments || [],
        },
        applicationProcess: {
          en: schEn.applicationProcedure || [],
          hi: schHi.applicationProcedure || [],
          gu: schGu.applicationProcedure || [],
        },
        officialPortalName: schEn.officialPortalName || "",
        officialApplicationUrl: schEn.officialUrl || "",
        officialWebsite: schEn.officialUrl || "",
        tags: [schEn.audience.toLowerCase(), schEn.state.toLowerCase()],
        keywords: [schEn.title.toLowerCase(), schEn.ministry.toLowerCase()],
        featured: true,
        status: "published",
        verificationStatus: "unverified",
        publishedAt: new Date(),
        ...(adminId ? { createdBy: adminId, updatedBy: adminId } : {}),
      });

      schCreated += 1;
    }

    console.log("Migration completed:", {
      categories: { created: catCreated, skipped: catSkipped },
      services: { created: svcCreated, skipped: svcSkipped },
      schemes: { created: schCreated, skipped: schSkipped },
    });
  } finally {
    await disconnectDatabase();
  }
}

migrateFrontendContent().catch((err) => {
  console.error("Frontend content migration failed:", err);
  process.exit(1);
});
