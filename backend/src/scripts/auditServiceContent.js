require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/Service");
const Category = require("../models/Category");

(async () => {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DB_NAME || "india_helpdesk",
  });
  const services = await Service.find({ status: "published" })
    .populate("category", "slug name")
    .select(
      "slug title category department ministry governmentLevel state shortDescription description whoCanApply eligibility requiredDocuments optionalDocuments fees processingTime applicationSteps trackingGuide trackingUrl faqs officialPortalName officialApplicationUrl officialWebsite verificationStatus"
    )
    .lean();

  let missingWhoEn = 0;
  let missingWhoHi = 0;
  let missingWhoGu = 0;
  let missingWhoMr = 0;
  let missingFaqs = 0;
  let faqsMissingMr = 0;
  const rows = [];

  for (const s of services) {
    const whoEn = Array.isArray(s.whoCanApply?.en) ? s.whoCanApply.en.filter(Boolean) : [];
    const whoHi = Array.isArray(s.whoCanApply?.hi) ? s.whoCanApply.hi.filter(Boolean) : [];
    const whoGu = Array.isArray(s.whoCanApply?.gu) ? s.whoCanApply.gu.filter(Boolean) : [];
    const whoMr = Array.isArray(s.whoCanApply?.mr) ? s.whoCanApply.mr.filter(Boolean) : [];
    const faqs = Array.isArray(s.faqs) ? s.faqs : [];

    if (!whoEn.length) missingWhoEn++;
    if (!whoHi.length) missingWhoHi++;
    if (!whoGu.length) missingWhoGu++;
    if (!whoMr.length) missingWhoMr++;
    if (!faqs.length) missingFaqs++;
    if (faqs.length && faqs.some((f) => !f.question?.mr || !f.answer?.mr)) {
      faqsMissingMr++;
    }

    rows.push({
      slug: s.slug,
      cat: s.category?.slug || "unknown",
      title: s.title?.en || "",
      who: { en: whoEn.length, hi: whoHi.length, gu: whoGu.length, mr: whoMr.length },
      faqs: faqs.length,
      faqsMissingMr: faqs.filter((f) => !f.question?.mr || !f.answer?.mr).length,
      hasElig: Boolean(s.eligibility?.en?.trim()),
      hasDocs: Boolean(s.requiredDocuments?.en?.length),
      hasFees: Boolean(s.fees?.en?.trim()),
      hasTime: Boolean(s.processingTime?.en?.trim()),
      hasSteps: Boolean(s.applicationSteps?.en?.length),
      hasTrack: Boolean(s.trackingGuide?.en?.trim()),
    });
  }

  console.log("=== SUMMARY ===");
  console.log("Total published services:", services.length);
  console.log("Missing whoCanApply.en:", missingWhoEn);
  console.log("Missing whoCanApply.hi:", missingWhoHi);
  console.log("Missing whoCanApply.gu:", missingWhoGu);
  console.log("Missing whoCanApply.mr:", missingWhoMr);
  console.log("Missing faqs:", missingFaqs);
  console.log("Services with FAQs missing Marathi:", faqsMissingMr);
  console.log("\n=== SAMPLE MISSING ===");
  console.log(
    JSON.stringify(
      rows.filter((r) => r.who.en === 0 || r.faqs === 0).slice(0, 20),
      null,
      2
    )
  );

  // Category breakdown
  const byCat = {};
  for (const r of rows) {
    if (!byCat[r.cat]) byCat[r.cat] = { total: 0, missingWho: 0, missingFaqs: 0 };
    byCat[r.cat].total++;
    if (r.who.en === 0) byCat[r.cat].missingWho++;
    if (r.faqs === 0) byCat[r.cat].missingFaqs++;
  }
  console.log("\n=== BY CATEGORY ===");
  console.log(JSON.stringify(byCat, null, 2));

  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
