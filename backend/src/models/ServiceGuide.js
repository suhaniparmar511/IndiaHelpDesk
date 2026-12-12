const mongoose = require("mongoose");
const { CONTENT_STATUSES, SUPPORTED_LANGUAGES } = require("../constants");
const {
  multilingualArraySchema,
  multilingualRequiredStringSchema,
  multilingualStringSchema,
} = require("./subSchemas");

const guideFaqSchema = new mongoose.Schema(
  {
    question: { type: multilingualStringSchema, required: true },
    answer: { type: multilingualStringSchema, required: true },
  },
  { _id: false }
);

const serviceGuideSchema = new mongoose.Schema(
  {
    title: { type: multilingualRequiredStringSchema, required: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    introduction: { type: multilingualStringSchema, default: () => ({}) },
    applicationSteps: { type: multilingualArraySchema, default: () => ({}) },
    requiredDocuments: { type: multilingualArraySchema, default: () => ({}) },
    importantInstructions: {
      type: multilingualArraySchema,
      default: () => ({}),
    },
    commonMistakes: { type: multilingualArraySchema, default: () => ({}) },
    faqs: [guideFaqSchema],
    language: {
      type: String,
      enum: SUPPORTED_LANGUAGES,
      default: "en",
    },
    status: {
      type: String,
      enum: CONTENT_STATUSES,
      default: "draft",
    },
    seo: {
      metaTitle: { type: String, trim: true, default: "" },
      metaDescription: { type: String, trim: true, default: "" },
      keywords: [{ type: String, trim: true }],
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

serviceGuideSchema.index({ service: 1, status: 1, language: 1 });
serviceGuideSchema.index(
  {
    "title.en": "text",
    "title.hi": "text",
    "title.gu": "text",
    "introduction.en": "text",
  },
  { language_override: "textIndexLanguage" }
);

module.exports = mongoose.model("ServiceGuide", serviceGuideSchema);
