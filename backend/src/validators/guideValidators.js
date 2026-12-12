const { z } = require("zod");
const { CONTENT_STATUSES, SUPPORTED_LANGUAGES } = require("../constants");
const {
  multilingualArraySchema,
  multilingualRequiredStringSchema,
  multilingualStringSchema,
  objectIdSchema,
  slugSchema,
} = require("./commonSchemas");

const faqItemSchema = z.object({
  question: multilingualStringSchema,
  answer: multilingualStringSchema,
});

const guideFields = {
  title: multilingualRequiredStringSchema,
  slug: slugSchema,
  service: objectIdSchema,
  introduction: multilingualStringSchema,
  applicationSteps: multilingualArraySchema,
  requiredDocuments: multilingualArraySchema,
  importantInstructions: multilingualArraySchema,
  commonMistakes: multilingualArraySchema,
  faqs: z.array(faqItemSchema),
  language: z.enum(SUPPORTED_LANGUAGES),
  status: z.enum(CONTENT_STATUSES),
  seo: z.object({
    metaTitle: z.string().trim().max(160).optional(),
    metaDescription: z.string().trim().max(320).optional(),
    keywords: z.array(z.string().trim()).optional(),
  }),
};

const createGuideSchema = z.object({
  title: guideFields.title,
  slug: guideFields.slug,
  service: guideFields.service,
  introduction: guideFields.introduction.optional(),
  applicationSteps: guideFields.applicationSteps.optional(),
  requiredDocuments: guideFields.requiredDocuments.optional(),
  importantInstructions: guideFields.importantInstructions.optional(),
  commonMistakes: guideFields.commonMistakes.optional(),
  faqs: guideFields.faqs.optional().default([]),
  language: guideFields.language.optional().default("en"),
  status: guideFields.status.optional().default("draft"),
  seo: guideFields.seo.optional(),
});

const updateGuideSchema = z.object(guideFields).partial();

module.exports = {
  createGuideSchema,
  updateGuideSchema,
};
