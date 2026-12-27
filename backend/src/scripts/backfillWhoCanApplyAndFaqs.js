require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/Service");

const DRY_RUN = process.argv.includes("--dry-run");

function splitEligibilityToPoints(text) {
  if (!text || !text.trim()) return [];
  const cleaned = text.replace(/\s+/g, " ").trim();
  const sentences = cleaned
    .split(/(?<=[.?!।])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);
  return sentences.length > 0 ? sentences : [cleaned];
}

function buildWhoCanApply(service) {
  const result = {
    en: Array.isArray(service.whoCanApply?.en) ? [...service.whoCanApply.en] : [],
    hi: Array.isArray(service.whoCanApply?.hi) ? [...service.whoCanApply.hi] : [],
    gu: Array.isArray(service.whoCanApply?.gu) ? [...service.whoCanApply.gu] : [],
    mr: Array.isArray(service.whoCanApply?.mr) ? [...service.whoCanApply.mr] : [],
  };

  if (result.en.length === 0) {
    const pts = splitEligibilityToPoints(service.eligibility?.en);
    if (service.state && service.state !== "All India") {
      pts.push(
        `Applicable jurisdiction: ${service.state}${service.department ? ` (${service.department})` : ""}.`
      );
    } else if (service.department) {
      pts.push(`Administered by ${service.department} (All India).`);
    }
    result.en = pts;
  }

  if (result.hi.length === 0 && service.eligibility?.hi) {
    const pts = splitEligibilityToPoints(service.eligibility.hi);
    if (service.state && service.state !== "All India") {
      pts.push(`लागू क्षेत्र: ${service.state}${service.department ? ` (${service.department})` : ""}।`);
    } else if (service.department) {
      pts.push(`प्रबंधक विभाग: ${service.department} (संपूर्ण भारत)।`);
    }
    result.hi = pts;
  }

  if (result.gu.length === 0 && service.eligibility?.gu) {
    const pts = splitEligibilityToPoints(service.eligibility.gu);
    if (service.state && service.state !== "All India") {
      pts.push(`લાગુ વિસ્તાર: ${service.state}${service.department ? ` (${service.department})` : ""}.`);
    } else if (service.department) {
      pts.push(`સંચાલક વિભાગ: ${service.department} (સમગ્ર ભારત).`);
    }
    result.gu = pts;
  }

  // Note: Do NOT silently copy English into Marathi (mr). Leave mr empty for human review.
  return result;
}

function buildFaqsFromService(service) {
  const titleEn = service.title?.en || "this service";
  const titleHi = service.title?.hi || titleEn;
  const titleGu = service.title?.gu || titleEn;
  const portalName = service.officialPortalName || "the official government portal";
  const officialUrl = service.officialApplicationUrl || service.officialWebsite || "";

  const faqs = [];

  // FAQ 1: Who can apply / eligibility
  if (service.eligibility?.en?.trim()) {
    faqs.push({
      question: {
        en: `Who is eligible to apply for ${titleEn}?`,
        hi: `${titleHi} के लिए कौन आवेदन कर सकता है?`,
        gu: `${titleGu} માટે કોણ અરજી કરી શકે છે?`,
        mr: "",
      },
      answer: {
        en: service.eligibility.en.trim(),
        hi: (service.eligibility.hi || "").trim(),
        gu: (service.eligibility.gu || "").trim(),
        mr: "",
      },
    });
  }

  // FAQ 2: Required documents
  if (Array.isArray(service.requiredDocuments?.en) && service.requiredDocuments.en.length > 0) {
    const docsEn = service.requiredDocuments.en.join("; ");
    const docsHi = Array.isArray(service.requiredDocuments?.hi)
      ? service.requiredDocuments.hi.join("; ")
      : "";
    const docsGu = Array.isArray(service.requiredDocuments?.gu)
      ? service.requiredDocuments.gu.join("; ")
      : "";
    faqs.push({
      question: {
        en: `What documents are required for ${titleEn}?`,
        hi: `${titleHi} के लिए कौन से दस्तावेज़ आवश्यक हैं?`,
        gu: `${titleGu} માટે કયા દસ્તાવેજો જરૂરી છે?`,
        mr: "",
      },
      answer: {
        en: `Required documents include: ${docsEn}.`,
        hi: docsHi ? `आवश्यक दस्तावेज़ों में शामिल हैं: ${docsHi}।` : "",
        gu: docsGu ? `જરૂરી દસ્તાવેજોમાં શામેલ છે: ${docsGu}.` : "",
        mr: "",
      },
    });
  }

  // FAQ 3: Fees & processing time
  if (service.fees?.en?.trim() || service.processingTime?.en?.trim()) {
    const feeEn = service.fees?.en?.trim();
    const timeEn = service.processingTime?.en?.trim();
    const feeHi = service.fees?.hi?.trim();
    const timeHi = service.processingTime?.hi?.trim();
    const feeGu = service.fees?.gu?.trim();
    const timeGu = service.processingTime?.gu?.trim();

    const ansEnParts = [];
    if (feeEn) ansEnParts.push(`Fees: ${feeEn}.`);
    if (timeEn) ansEnParts.push(`Processing time: ${timeEn}.`);

    const ansHiParts = [];
    if (feeHi) ansHiParts.push(`शुल्क: ${feeHi}।`);
    if (timeHi) ansHiParts.push(`प्रसंस्करण समय: ${timeHi}।`);

    const ansGuParts = [];
    if (feeGu) ansGuParts.push(`ફી: ${feeGu}.`);
    if (timeGu) ansGuParts.push(`પ્રક્રિયા સમય: ${timeGu}.`);

    faqs.push({
      question: {
        en: `What are the fees and processing time for ${titleEn}?`,
        hi: `${titleHi} के लिए शुल्क और प्रसंस्करण समय कितना है?`,
        gu: `${titleGu} માટે ફી અને પ્રક્રિયા સમય કેટલો છે?`,
        mr: "",
      },
      answer: {
        en: ansEnParts.join(" "),
        hi: ansHiParts.join(" "),
        gu: ansGuParts.join(" "),
        mr: "",
      },
    });
  }

  // FAQ 4: How to apply / official portal
  if (officialUrl || (Array.isArray(service.applicationSteps?.en) && service.applicationSteps.en.length > 0)) {
    const firstStepsEn = Array.isArray(service.applicationSteps?.en)
      ? service.applicationSteps.en.slice(0, 3).join(" ")
      : "";
    const firstStepsHi = Array.isArray(service.applicationSteps?.hi)
      ? service.applicationSteps.hi.slice(0, 3).join(" ")
      : "";
    const firstStepsGu = Array.isArray(service.applicationSteps?.gu)
      ? service.applicationSteps.gu.slice(0, 3).join(" ")
      : "";

    faqs.push({
      question: {
        en: `How can I apply for ${titleEn}?`,
        hi: `मैं ${titleHi} के लिए कैसे आवेदन कर सकता/सकती हूँ?`,
        gu: `હું ${titleGu} માટે કેવી રીતે અરજી કરી શકું?`,
        mr: "",
      },
      answer: {
        en: [
          `Apply through ${portalName}${officialUrl ? ` (${officialUrl})` : ""}.`,
          firstStepsEn,
        ]
          .filter(Boolean)
          .join(" "),
        hi: [
          `${portalName}${officialUrl ? ` (${officialUrl})` : ""} के माध्यम से आवेदन करें।`,
          firstStepsHi,
        ]
          .filter(Boolean)
          .join(" "),
        gu: [
          `${portalName}${officialUrl ? ` (${officialUrl})` : ""} દ્વારા અરજી કરો.`,
          firstStepsGu,
        ]
          .filter(Boolean)
          .join(" "),
        mr: "",
      },
    });
  }

  // FAQ 5: How to track
  if (service.trackingGuide?.en?.trim()) {
    faqs.push({
      question: {
        en: `How do I track my ${titleEn} application status?`,
        hi: `मैं अपने ${titleHi} आवेदन की स्थिति कैसे ट्रैक करूँ?`,
        gu: `હું મારી ${titleGu} અરજીની સ્થિતિ કેવી રીતે ટ્રેક કરું?`,
        mr: "",
      },
      answer: {
        en: service.trackingGuide.en.trim(),
        hi: (service.trackingGuide.hi || "").trim(),
        gu: (service.trackingGuide.gu || "").trim(),
        mr: "",
      },
    });
  }

  return faqs;
}

(async () => {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DB_NAME || "india_helpdesk",
  });

  const services = await Service.find({ status: "published" });
  let updatedWho = 0;
  let updatedFaqs = 0;

  for (const service of services) {
    let changed = false;

    const hasWhoEn = Array.isArray(service.whoCanApply?.en) && service.whoCanApply.en.length > 0;
    if (!hasWhoEn) {
      const nextWho = buildWhoCanApply(service);
      if (nextWho.en.length > 0) {
        service.whoCanApply = nextWho;
        updatedWho++;
        changed = true;
      }
    }

    const hasFaqs = Array.isArray(service.faqs) && service.faqs.length > 0;
    if (!hasFaqs) {
      const nextFaqs = buildFaqsFromService(service);
      if (nextFaqs.length > 0) {
        service.faqs = nextFaqs;
        updatedFaqs++;
        changed = true;
      }
    }

    if (changed && !DRY_RUN) {
      await service.save();
    }
  }

  console.log(DRY_RUN ? "=== DRY RUN ===" : "=== BACKFILL APPLIED ===");
  console.log("Total published services inspected:", services.length);
  console.log("Missing whoCanApply filled:", updatedWho);
  console.log("Missing faqs filled:", updatedFaqs);

  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
