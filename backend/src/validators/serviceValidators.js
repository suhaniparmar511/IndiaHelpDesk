const { z } = require("zod");
const { CONTENT_STATUSES, SERVICE_TYPES } = require("../constants");
const {
  multilingualArraySchema,
  multilingualRequiredStringSchema,
  multilingualStringSchema,
  objectIdSchema,
  slugSchema,
} = require("./commonSchemas");

const serviceFields = {
  title: multilingualRequiredStringSchema,
  slug: slugSchema,
  shortDescription: multilingualStringSchema,
  description: multilingualStringSchema,
  category: objectIdSchema,
  subcategory: z.string().trim().max(120),
  department: z.string().trim().max(200),
  governmentLevel: z.enum(["central", "state", "local"]),
  state: z.string().trim().max(100),
  beneficiaryGroup: z.string().trim().max(120),
  serviceType: z.enum(SERVICE_TYPES),
  eligibility: multilingualStringSchema,
  requiredDocuments: multilingualArraySchema,
  applicationSteps: multilingualArraySchema,
  fees: multilingualStringSchema,
  processingTime: multilingualStringSchema,
  whoCanApply: multilingualArraySchema,
  optionalDocuments: multilingualArraySchema,
  trackingGuide: multilingualStringSchema,
  faqs: z.array(
    z.object({
      question: multilingualStringSchema,
      answer: multilingualStringSchema,
    })
  ),
  officialPortalName: z.string().trim().max(200),
  officialApplicationUrl: z.string().trim().url().or(z.literal("")),
  officialWebsite: z.string().trim().url().or(z.literal("")),
  officialSources: z.array(objectIdSchema),
  image: z.string().trim().max(500),
  tags: z.array(z.string().trim()),
  keywords: z.array(z.string().trim()),
  aliases: z.array(z.string().trim()),
  featured: z.boolean(),
  status: z.enum(CONTENT_STATUSES),
};

const createServiceSchema = z.object({
  title: serviceFields.title,
  slug: serviceFields.slug,
  shortDescription: serviceFields.shortDescription.optional(),
  description: serviceFields.description.optional(),
  category: serviceFields.category,
  subcategory: serviceFields.subcategory.optional().default(""),
  department: serviceFields.department.optional().default(""),
  governmentLevel: serviceFields.governmentLevel.optional().default("central"),
  state: serviceFields.state.optional().default("All India"),
  beneficiaryGroup: serviceFields.beneficiaryGroup.optional().default(""),
  serviceType: serviceFields.serviceType.optional().default("central"),
  eligibility: serviceFields.eligibility.optional(),
  requiredDocuments: serviceFields.requiredDocuments.optional(),
  applicationSteps: serviceFields.applicationSteps.optional(),
  fees: serviceFields.fees.optional(),
  processingTime: serviceFields.processingTime.optional(),
  whoCanApply: serviceFields.whoCanApply.optional(),
  optionalDocuments: serviceFields.optionalDocuments.optional(),
  trackingGuide: serviceFields.trackingGuide.optional(),
  faqs: serviceFields.faqs.optional().default([]),
  officialPortalName: serviceFields.officialPortalName.optional(),
  officialApplicationUrl: serviceFields.officialApplicationUrl.optional(),
  officialWebsite: serviceFields.officialWebsite.optional(),
  officialSources: serviceFields.officialSources.optional().default([]),
  image: serviceFields.image.optional(),
  tags: serviceFields.tags.optional().default([]),
  keywords: serviceFields.keywords.optional().default([]),
  aliases: serviceFields.aliases.optional().default([]),
  featured: serviceFields.featured.optional().default(false),
  status: serviceFields.status.optional().default("draft"),
});

const updateServiceSchema = z.object(serviceFields).partial();

module.exports = {
  createServiceSchema,
  updateServiceSchema,
};
