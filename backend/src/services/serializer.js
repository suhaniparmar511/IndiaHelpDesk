const { pickTranslation } = require("../utils/language");

function rawStringField(field) {
  return {
    en: (field && field.en) || "",
    hi: (field && field.hi) || "",
    gu: (field && field.gu) || "",
    mr: (field && field.mr) || "",
  };
}

function rawArrayField(field) {
  return {
    en: Array.isArray(field && field.en) ? field.en : [],
    hi: Array.isArray(field && field.hi) ? field.hi : [],
    gu: Array.isArray(field && field.gu) ? field.gu : [],
    mr: Array.isArray(field && field.mr) ? field.mr : [],
  };
}

function serializeCategory(doc, lang = "en", raw = false) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    id: obj._id,
    name: raw ? rawStringField(obj.name) : pickTranslation(obj.name, lang),
    slug: obj.slug,
    description: raw
      ? rawStringField(obj.description)
      : pickTranslation(obj.description, lang),
    icon: obj.icon,
    image: obj.image,
    displayOrder: obj.displayOrder,
    featured: Boolean(obj.featured),
    isActive: obj.isActive !== false,
    subcategories: (obj.subcategories || []).map((sub) => ({
      slug: sub.slug,
      name: raw ? rawStringField(sub.name) : pickTranslation(sub.name, lang),
    })),
    status: obj.status,
    ...(typeof obj.serviceCount === "number"
      ? { serviceCount: obj.serviceCount }
      : {}),
    ...(typeof obj.schemeCount === "number"
      ? { schemeCount: obj.schemeCount }
      : {}),
    language: lang,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

function serializeService(doc, lang = "en", raw = false) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  const category =
    obj.category && typeof obj.category === "object" && obj.category.name
      ? serializeCategory(obj.category, lang, raw)
      : obj.category;

  const hasTitleInLang = Boolean(
    obj.title && typeof obj.title[lang] === "string" && obj.title[lang].trim()
  );

  return {
    id: obj._id,
    title: raw ? rawStringField(obj.title) : pickTranslation(obj.title, lang),
    translationMissing: lang !== "en" && !hasTitleInLang,
    slug: obj.slug,
    shortDescription: raw
      ? rawStringField(obj.shortDescription)
      : pickTranslation(obj.shortDescription, lang),
    description: raw
      ? rawStringField(obj.description)
      : pickTranslation(obj.description, lang),
    category,
    subcategory: obj.subcategory || "",
    department: obj.department,
    ministry: obj.ministry || "",
    governmentLevel: obj.governmentLevel || obj.serviceType || "central",
    state: obj.state,
    unionTerritory: obj.unionTerritory || "",
    district: obj.district || "",
    applicableRegions: obj.applicableRegions || [],
    beneficiaryGroup: obj.beneficiaryGroup || "",
    serviceType: obj.serviceType,
    eligibility: raw
      ? rawStringField(obj.eligibility)
      : pickTranslation(obj.eligibility, lang),
    requiredDocuments: raw
      ? rawArrayField(obj.requiredDocuments)
      : pickTranslation(obj.requiredDocuments, lang),
    applicationSteps: raw
      ? rawArrayField(obj.applicationSteps)
      : pickTranslation(obj.applicationSteps, lang),
    fees: raw ? rawStringField(obj.fees) : pickTranslation(obj.fees, lang),
    processingTime: raw
      ? rawStringField(obj.processingTime)
      : pickTranslation(obj.processingTime, lang),
    whoCanApply: raw
      ? rawArrayField(obj.whoCanApply)
      : pickTranslation(obj.whoCanApply, lang),
    optionalDocuments: raw
      ? rawArrayField(obj.optionalDocuments)
      : pickTranslation(obj.optionalDocuments, lang),
    trackingGuide: raw
      ? rawStringField(obj.trackingGuide)
      : pickTranslation(obj.trackingGuide, lang),
    trackingUrl: obj.trackingUrl || "",
    importantNotes: raw
      ? rawArrayField(obj.importantNotes)
      : pickTranslation(obj.importantNotes, lang),
    icon: obj.icon || "",
    faqs: (obj.faqs || []).map((faq) => ({
      question: raw
        ? rawStringField(faq.question)
        : pickTranslation(faq.question, lang),
      answer: raw
        ? rawStringField(faq.answer)
        : pickTranslation(faq.answer, lang),
    })),
    officialPortalName: obj.officialPortalName || "",
    officialApplicationUrl: obj.officialApplicationUrl,
    officialWebsite: obj.officialWebsite,
    officialSources: obj.officialSources,
    image: obj.image || "",
    tags: obj.tags || [],
    keywords: obj.keywords || [],
    aliases: obj.aliases || [],
    featured: Boolean(obj.featured),
    status: obj.status,
    verificationStatus: obj.verificationStatus,
    publishedAt: obj.publishedAt,
    lastVerifiedAt: obj.lastVerifiedAt,
    language: lang,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

function serializeScheme(doc, lang = "en", raw = false) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  const category =
    obj.category && typeof obj.category === "object" && obj.category.name
      ? serializeCategory(obj.category, lang, raw)
      : obj.category;

  return {
    id: obj._id,
    name: raw ? rawStringField(obj.name) : pickTranslation(obj.name, lang),
    slug: obj.slug,
    shortDescription: raw
      ? rawStringField(obj.shortDescription)
      : pickTranslation(obj.shortDescription, lang),
    description: raw
      ? rawStringField(obj.description)
      : pickTranslation(obj.description, lang),
    category,
    department: obj.department,
    governmentLevel: obj.governmentLevel || obj.schemeType || "central",
    state: obj.state,
    beneficiaryGroup: obj.beneficiaryGroup || obj.audience || "",
    schemeType: obj.schemeType,
    eligibility: raw
      ? rawStringField(obj.eligibility)
      : pickTranslation(obj.eligibility, lang),
    benefits: raw
      ? rawStringField(obj.benefits)
      : pickTranslation(obj.benefits, lang),
    financialAssistance: raw
      ? rawStringField(obj.financialAssistance)
      : pickTranslation(obj.financialAssistance, lang),
    importantDates: raw
      ? rawStringField(obj.importantDates)
      : pickTranslation(obj.importantDates, lang),
    audience: obj.audience || "Students",
    requiredDocuments: raw
      ? rawArrayField(obj.requiredDocuments)
      : pickTranslation(obj.requiredDocuments, lang),
    applicationProcess: raw
      ? rawArrayField(obj.applicationProcess)
      : pickTranslation(obj.applicationProcess, lang),
    officialPortalName: obj.officialPortalName || "",
    officialApplicationUrl: obj.officialApplicationUrl,
    officialWebsite: obj.officialWebsite,
    officialSources: obj.officialSources,
    image: obj.image || "",
    launchDate: obj.launchDate,
    lastDate: obj.lastDate,
    tags: obj.tags || [],
    keywords: obj.keywords || [],
    aliases: obj.aliases || [],
    featured: Boolean(obj.featured),
    status: obj.status,
    verificationStatus: obj.verificationStatus,
    publishedAt: obj.publishedAt,
    lastVerifiedAt: obj.lastVerifiedAt,
    language: lang,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

function serializeGuide(doc, lang = "en", raw = false) {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  const hasTitleInLang = Boolean(
    obj.title && typeof obj.title[lang] === "string" && obj.title[lang].trim()
  );

  return {
    id: obj._id,
    title: raw ? rawStringField(obj.title) : pickTranslation(obj.title, lang),
    translationMissing: lang !== "en" && !hasTitleInLang,
    slug: obj.slug,
    service: obj.service,
    introduction: raw
      ? rawStringField(obj.introduction)
      : pickTranslation(obj.introduction, lang),
    applicationSteps: raw
      ? rawArrayField(obj.applicationSteps)
      : pickTranslation(obj.applicationSteps, lang),
    requiredDocuments: raw
      ? rawArrayField(obj.requiredDocuments)
      : pickTranslation(obj.requiredDocuments, lang),
    importantInstructions: raw
      ? rawArrayField(obj.importantInstructions)
      : pickTranslation(obj.importantInstructions, lang),
    commonMistakes: raw
      ? rawArrayField(obj.commonMistakes)
      : pickTranslation(obj.commonMistakes, lang),
    faqs: (obj.faqs || []).map((faq) => ({
      question: raw
        ? rawStringField(faq.question)
        : pickTranslation(faq.question, lang),
      answer: raw
        ? rawStringField(faq.answer)
        : pickTranslation(faq.answer, lang),
    })),
    guideLanguage: obj.language,
    language: lang,
    status: obj.status,
    seo: obj.seo,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

module.exports = {
  serializeCategory,
  serializeService,
  serializeScheme,
  serializeGuide,
};
