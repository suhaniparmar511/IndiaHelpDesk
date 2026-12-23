require("dotenv").config({
  path: require("node:path").resolve(__dirname, "../.env"),
});
const { connectDatabase, disconnectDatabase } = require("../src/config/database");
const Service = require("../src/models/Service");

function hasText(field, lang) {
  return Boolean(field && typeof field[lang] === "string" && field[lang].trim() !== "");
}
function hasArr(field, lang) {
  return Boolean(field && Array.isArray(field[lang]) && field[lang].length > 0);
}

(async () => {
  await connectDatabase();
  const services = await Service.find().lean();

  const stats = {
    totalServices: services.length,
    published: services.filter((s) => s.status === "published").length,
    verified: services.filter((s) => s.verificationStatus === "verified").length,
    unverified: services.filter((s) => s.verificationStatus !== "verified").length,
    completeNineSectionsEn: 0,
    missingSectionsCount: {
      overview: 0,
      whoCanApply: 0,
      eligibility: 0,
      requiredDocuments: 0,
      feesOrTime: 0,
      applicationSteps: 0,
      trackingGuide: 0,
      faqs: 0,
      officialUrl: 0,
    },
    titleCoverage: { en: 0, hi: 0, gu: 0, mr: 0 },
  };

  for (const s of services) {
    for (const lang of ["en", "hi", "gu", "mr"]) {
      if (hasText(s.title, lang)) stats.titleCoverage[lang] += 1;
    }

    const s1 = hasText(s.description, "en") || hasText(s.shortDescription, "en");
    const s2 = hasArr(s.whoCanApply, "en");
    const s3 = hasText(s.eligibility, "en");
    const s4 = hasArr(s.requiredDocuments, "en");
    const s5 = hasText(s.fees, "en") || hasText(s.processingTime, "en");
    const s6 = hasArr(s.applicationSteps, "en");
    const s7 = hasText(s.trackingGuide, "en") || Boolean(s.trackingUrl);
    const s8 = Array.isArray(s.faqs) && s.faqs.length > 0;
    const s9 = Boolean(s.officialApplicationUrl || s.officialWebsite);

    if (!s1) stats.missingSectionsCount.overview += 1;
    if (!s2) stats.missingSectionsCount.whoCanApply += 1;
    if (!s3) stats.missingSectionsCount.eligibility += 1;
    if (!s4) stats.missingSectionsCount.requiredDocuments += 1;
    if (!s5) stats.missingSectionsCount.feesOrTime += 1;
    if (!s6) stats.missingSectionsCount.applicationSteps += 1;
    if (!s7) stats.missingSectionsCount.trackingGuide += 1;
    if (!s8) stats.missingSectionsCount.faqs += 1;
    if (!s9) stats.missingSectionsCount.officialUrl += 1;

    if (s1 && s2 && s3 && s4 && s5 && s6 && s7 && s8 && s9) {
      stats.completeNineSectionsEn += 1;
    }
  }

  console.log(JSON.stringify(stats, null, 2));
  await disconnectDatabase();
})();
