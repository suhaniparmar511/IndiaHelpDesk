const { z } = require("zod");
const {
  CONTENT_STATUSES,
  VERIFICATION_STATUSES,
} = require("../constants");

const objectIdRegex = /^[a-f\d]{24}$/i;

const objectIdSchema = z
  .string()
  .regex(objectIdRegex, "Invalid MongoDB ObjectId");

const slugSchema = z
  .string()
  .min(2)
  .max(150)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain lowercase letters, numbers, and hyphens only"
  );

const multilingualRequiredStringSchema = z.object({
  en: z.string().trim().min(1, "English text is required"),
  hi: z.string().trim().optional().default(""),
  gu: z.string().trim().optional().default(""),
  mr: z.string().trim().optional().default(""),
});

const multilingualStringSchema = z.object({
  en: z.string().trim().optional().default(""),
  hi: z.string().trim().optional().default(""),
  gu: z.string().trim().optional().default(""),
  mr: z.string().trim().optional().default(""),
});

const multilingualArraySchema = z.object({
  en: z.array(z.string().trim().min(1)).optional().default([]),
  hi: z.array(z.string().trim().min(1)).optional().default([]),
  gu: z.array(z.string().trim().min(1)).optional().default([]),
  mr: z.array(z.string().trim().min(1)).optional().default([]),
});

const statusUpdateSchema = z.object({
  status: z.enum(CONTENT_STATUSES),
});

const verificationUpdateSchema = z.object({
  verificationStatus: z.enum(VERIFICATION_STATUSES),
  notes: z.string().trim().max(1000).optional(),
});

module.exports = {
  objectIdSchema,
  slugSchema,
  multilingualRequiredStringSchema,
  multilingualStringSchema,
  multilingualArraySchema,
  statusUpdateSchema,
  verificationUpdateSchema,
};
