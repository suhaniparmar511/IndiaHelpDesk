const { z } = require("zod");
const { FEEDBACK_STATUSES } = require("../constants");
const { objectIdSchema } = require("./commonSchemas");

const createFeedbackSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(3000),
  relatedService: objectIdSchema.nullable().optional(),
});

const updateFeedbackStatusSchema = z.object({
  status: z.enum(FEEDBACK_STATUSES),
});

module.exports = {
  createFeedbackSchema,
  updateFeedbackStatusSchema,
};
