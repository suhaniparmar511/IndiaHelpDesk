const { z } = require("zod");
const { BOOKMARK_ITEM_TYPES } = require("../constants");
const { objectIdSchema } = require("./commonSchemas");

const createBookmarkSchema = z
  .object({
    itemType: z.enum(BOOKMARK_ITEM_TYPES),
    itemId: objectIdSchema.optional(),
    itemSlug: z.string().trim().min(1).max(200).optional(),
    itemTitle: z.string().trim().min(1).max(300).optional(),
  })
  .refine((data) => Boolean(data.itemId || data.itemSlug), {
    message: "Either itemId or itemSlug is required",
  });

module.exports = {
  createBookmarkSchema,
};
