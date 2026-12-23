const { z } = require("zod");
const { CONTENT_STATUSES } = require("../constants");
const {
  multilingualRequiredStringSchema,
  multilingualStringSchema,
  slugSchema,
} = require("./commonSchemas");

const categoryFields = {
  name: multilingualRequiredStringSchema,
  slug: slugSchema,
  description: multilingualStringSchema,
  icon: z.string().trim().max(80),
  image: z.string().trim().max(300),
  displayOrder: z.number().int().min(0),
  featured: z.boolean(),
  isActive: z.boolean(),
  subcategories: z.array(
    z.object({
      name: multilingualStringSchema,
      slug: z.string().trim().max(120),
    })
  ),
  status: z.enum(CONTENT_STATUSES),
};

const createCategorySchema = z.object({
  name: categoryFields.name,
  slug: categoryFields.slug,
  description: categoryFields.description.optional(),
  icon: categoryFields.icon.optional().default(""),
  image: categoryFields.image.optional().default(""),
  displayOrder: categoryFields.displayOrder.optional().default(0),
  featured: categoryFields.featured.optional().default(false),
  isActive: categoryFields.isActive.optional().default(true),
  subcategories: categoryFields.subcategories.optional().default([]),
  status: categoryFields.status.optional().default("published"),
});

const updateCategorySchema = z.object(categoryFields).partial();

module.exports = {
  createCategorySchema,
  updateCategorySchema,
};
