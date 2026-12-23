const mongoose = require("mongoose");
const { CONTENT_STATUSES } = require("../constants");
const {
  multilingualRequiredStringSchema,
  multilingualStringSchema,
} = require("./subSchemas");

const categorySchema = new mongoose.Schema(
  {
    name: { type: multilingualRequiredStringSchema, required: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: { type: multilingualStringSchema, default: () => ({}) },
    icon: { type: String, trim: true, default: "" },
    image: { type: String, trim: true, default: "" },
    displayOrder: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    subcategories: [
      {
        _id: false,
        name: { type: multilingualStringSchema, default: () => ({}) },
        slug: { type: String, trim: true, lowercase: true },
      },
    ],
    status: {
      type: String,
      enum: CONTENT_STATUSES,
      default: "published",
    },
  },
  { timestamps: true }
);

categorySchema.index({ status: 1, displayOrder: 1 });
categorySchema.index({
  "name.en": "text",
  "name.hi": "text",
  "name.gu": "text",
  "description.en": "text",
});

module.exports = mongoose.model("Category", categorySchema);
