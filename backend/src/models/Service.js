const mongoose = require("mongoose");
const {
  CONTENT_STATUSES,
  GOVERNMENT_LEVELS,
  SERVICE_TYPES,
  VERIFICATION_STATUSES,
} = require("../constants");
const {
  multilingualArraySchema,
  multilingualRequiredStringSchema,
  multilingualStringSchema,
} = require("./subSchemas");

const serviceSchema = new mongoose.Schema(
  {
    title: { type: multilingualRequiredStringSchema, required: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: { type: multilingualStringSchema, default: () => ({}) },
    description: { type: multilingualStringSchema, default: () => ({}) },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    subcategory: { type: String, trim: true, default: "" },
    department: { type: String, trim: true, default: "" },
    ministry: { type: String, trim: true, default: "" },
    governmentLevel: {
      type: String,
      enum: GOVERNMENT_LEVELS,
      default: "central",
    },
    state: { type: String, trim: true, default: "All India" },
    unionTerritory: { type: String, trim: true, default: "" },
    district: { type: String, trim: true, default: "" },
    applicableRegions: [{ type: String, trim: true }],
    beneficiaryGroup: { type: String, trim: true, default: "" },
    serviceType: {
      type: String,
      enum: SERVICE_TYPES,
      default: "central",
    },
    eligibility: { type: multilingualStringSchema, default: () => ({}) },
    requiredDocuments: { type: multilingualArraySchema, default: () => ({}) },
    applicationSteps: { type: multilingualArraySchema, default: () => ({}) },
    fees: { type: multilingualStringSchema, default: () => ({}) },
    processingTime: { type: multilingualStringSchema, default: () => ({}) },
    whoCanApply: { type: multilingualArraySchema, default: () => ({}) },
    optionalDocuments: { type: multilingualArraySchema, default: () => ({}) },
    trackingGuide: { type: multilingualStringSchema, default: () => ({}) },
    trackingUrl: { type: String, trim: true, default: "" },
    importantNotes: { type: multilingualArraySchema, default: () => ({}) },
    relatedServices: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
    relatedSchemes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Scheme" }],
    icon: { type: String, trim: true, default: "" },
    faqs: [
      {
        _id: false,
        question: { type: multilingualStringSchema, default: () => ({}) },
        answer: { type: multilingualStringSchema, default: () => ({}) },
      },
    ],
    officialPortalName: { type: String, trim: true, default: "" },
    officialApplicationUrl: { type: String, trim: true, default: "" },
    officialWebsite: { type: String, trim: true, default: "" },
    officialSources: [
      { type: mongoose.Schema.Types.ObjectId, ref: "OfficialSource" },
    ],
    image: { type: String, trim: true, default: "" },
    tags: [{ type: String, trim: true, lowercase: true }],
    keywords: [{ type: String, trim: true, lowercase: true }],
    aliases: [{ type: String, trim: true, lowercase: true }],
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: CONTENT_STATUSES,
      default: "draft",
    },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "unverified",
    },
    publishedAt: { type: Date },
    lastVerifiedAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

serviceSchema.index({ status: 1, featured: -1, createdAt: -1 });
serviceSchema.index({ category: 1, state: 1, serviceType: 1 });
serviceSchema.index({ status: 1, governmentLevel: 1, state: 1 });
serviceSchema.index({ status: 1, category: 1, subcategory: 1 });
serviceSchema.index({ district: 1 });
serviceSchema.index({ verificationStatus: 1 });
serviceSchema.index({
  "title.en": "text",
  "title.hi": "text",
  "title.gu": "text",
  "shortDescription.en": "text",
  "description.en": "text",
  keywords: "text",
  aliases: "text",
  tags: "text",
});

module.exports = mongoose.model("Service", serviceSchema);
