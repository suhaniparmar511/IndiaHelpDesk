require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/Service");
const Scheme = require("../models/Scheme");
const Category = require("../models/Category");
const Geography = require("../models/Geography");
const OfficialSource = require("../models/OfficialSource");
const KnowledgeDocument = require("../models/KnowledgeDocument");

(async () => {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DB_NAME || "india_helpdesk",
  });

  const [services, schemes, categories, geographies, sources, kbCount] =
    await Promise.all([
      Service.find({}).populate("category", "slug name").lean(),
      Scheme.find({}).lean(),
      Category.find({}).lean(),
      Geography.find({}).lean(),
      OfficialSource.find({}).lean(),
      KnowledgeDocument.countDocuments(),
    ]);

  const countBy = (arr, fn) => {
    const out = {};
    for (const item of arr) {
      const k = fn(item) || "unspecified";
      out[k] = (out[k] || 0) + 1;
    }
    return out;
  };

  const svcAudit = {
    total: services.length,
    byStatus: countBy(services, (s) => s.status),
    byVerification: countBy(services, (s) => s.verificationStatus),
    byGovernmentLevel: countBy(services, (s) => s.governmentLevel),
    byState: countBy(services, (s) => s.state),
    missingWhoEn: services.filter((s) => !(s.whoCanApply?.en?.length)).length,
    missingWhoHi: services.filter((s) => !(s.whoCanApply?.hi?.length)).length,
    missingWhoGu: services.filter((s) => !(s.whoCanApply?.gu?.length)).length,
    missingWhoMr: services.filter((s) => !(s.whoCanApply?.mr?.length)).length,
    missingFaqs: services.filter((s) => !(s.faqs?.length)).length,
    missingDocs: services.filter((s) => !(s.requiredDocuments?.en?.length)).length,
    missingElig: services.filter((s) => !s.eligibility?.en?.trim()).length,
    missingFees: services.filter((s) => !s.fees?.en?.trim()).length,
    missingSteps: services.filter((s) => !(s.applicationSteps?.en?.length)).length,
    missingTracking: services.filter((s) => !s.trackingGuide?.en?.trim()).length,
    missingOfficialUrl: services.filter(
      (s) => !s.officialApplicationUrl?.trim() && !s.officialWebsite?.trim()
    ).length,
    byCategory: countBy(services, (s) => s.category?.slug || "uncategorized"),
  };

  const schemeAudit = {
    total: schemes.length,
    byStatus: countBy(schemes, (s) => s.status),
    byVerification: countBy(schemes, (s) => s.verificationStatus),
    bySchemeType: countBy(schemes, (s) => s.schemeType),
    byState: countBy(schemes, (s) => s.state),
    byBeneficiary: countBy(schemes, (s) => s.beneficiaryGroup),
    missingElig: schemes.filter((s) => !s.eligibility?.en?.trim()).length,
    missingDocs: schemes.filter((s) => !(s.requiredDocuments?.en?.length)).length,
    missingBenefits: schemes.filter((s) => !s.benefits?.en?.trim()).length,
    missingMr: schemes.filter((s) => !(s.name?.mr?.trim() || s.title?.mr?.trim())).length,
    missingOfficialUrl: schemes.filter(
      (s) => !s.officialApplicationUrl?.trim() && !s.officialWebsite?.trim()
    ).length,
  };

  const geoAudit = {
    total: geographies.length,
    byType: countBy(geographies, (g) => g.type),
    states: geographies.filter((g) => g.type === "state").map((g) => g.name).sort(),
    uts: geographies.filter((g) => g.type === "ut").map((g) => g.name).sort(),
  };

  const sourceAudit = {
    total: sources.length,
    byVerification: countBy(sources, (s) => s.verificationStatus),
  };

  console.log(
    JSON.stringify(
      {
        database: "india_helpdesk",
        categoriesTotal: categories.length,
        knowledgeDocumentsTotal: kbCount,
        services: svcAudit,
        schemes: schemeAudit,
        geography: geoAudit,
        officialSources: sourceAudit,
      },
      null,
      2
    )
  );

  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
