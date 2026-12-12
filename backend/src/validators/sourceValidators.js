const { z } = require("zod");
const { GOVERNMENT_LEVELS, SOURCE_TYPES } = require("../constants");
const { multilingualStringSchema, objectIdSchema } = require("./commonSchemas");

const sourceFields = {
  title: z.string().trim().min(2).max(200),
  name: multilingualStringSchema,
  slug: z.string().trim().max(160),
  url: z.string().trim().url("A valid official URL is required"),
  domain: z.string().trim().max(120),
  description: multilingualStringSchema,
  governmentLevel: z.enum(GOVERNMENT_LEVELS),
  sourceType: z.enum(SOURCE_TYPES),
  state: z.string().trim().max(100),
  department: z.string().trim().max(200),
  sourceCategory: z.string().trim().max(120),
  relatedServices: z.array(objectIdSchema),
  relatedSchemes: z.array(objectIdSchema),
  status: z.enum(["active", "inactive"]),
  notes: z.string().trim().max(1000),
};

const createSourceSchema = z.object({
  title: sourceFields.title,
  name: sourceFields.name.optional(),
  slug: sourceFields.slug.optional(),
  url: sourceFields.url,
  domain: sourceFields.domain.optional().default(""),
  description: sourceFields.description.optional(),
  governmentLevel: sourceFields.governmentLevel.optional().default("central"),
  sourceType: sourceFields.sourceType.optional().default("officialPortal"),
  state: sourceFields.state.optional().default("All India"),
  department: sourceFields.department.optional().default(""),
  sourceCategory: sourceFields.sourceCategory.optional().default(""),
  relatedServices: sourceFields.relatedServices.optional().default([]),
  relatedSchemes: sourceFields.relatedSchemes.optional().default([]),
  status: sourceFields.status.optional().default("active"),
  notes: sourceFields.notes.optional().default(""),
});

const updateSourceSchema = z.object(sourceFields).partial();

module.exports = {
  createSourceSchema,
  updateSourceSchema,
};
