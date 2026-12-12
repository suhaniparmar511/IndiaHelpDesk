const mongoose = require("mongoose");
const {
  CONTENT_STATUSES,
  SCHEME_TYPES,
  VERIFICATION_STATUSES,
} = require("../constants");
const {
  multilingualArraySchema,
  multilingualRequiredStringSchema,
  multilingualStringSchema,
} = require("./subSchemas");

const schemeSchema = new mongoose.Schema(
  {
    name: { type: multilingualRequiredStringSchema, required: true },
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
    department: { type: String, trim: true, default: "" },
    governmentLevel: {
      type: String,
      enum: ["central", "state"],
      default: "central",
    },
    state: { type: String, trim: true, default: "All India" },
    beneficiaryGroup: { type: String, trim: true, default: "" },
    schemeType: {
      type: String,
      enum: SCHEME_TYPES,
      default: "central",
    },
    eligibility: { type: multilingualStringSchema, default: () => ({}) },
    benefits: { type: multilingualStringSchema, default: () => ({}) },
    financialAssistance: { type: multilingualStringSchema, default: () => ({}) },
    importantDates: { type: multilingualStringSchema, default: () => ({}) },
    audience: { type: String, trim: true, default: "Students" },
    requiredDocuments: { type: multilingualArraySchema, default: () => ({}) },
    applicationProcess: { type: multilingualArraySchema, default: () => ({}) },
    officialPortalName: { type: String, trim: true, default: "" },
    officialApplicationUrl: { type: String, trim: true, default: "" },
    officialWebsite: { type: String, trim: true, default: "" },
    officialSources: [
      { type: mongoose.Schema.Types.ObjectId, ref: "OfficialSource" },
    ],
    image: { type: String, trim: true, default: "" },
    launchDate: { type: Date },
    lastDate: { type: Date },
    tags: [{ type: String, trim: true, lowercase: true }],
    keywords: [{ type: String, trim: true, lowercase: true }],
    aliases: [{ type: String, trim: true, lowercase: true }],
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
    featured: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

schemeSchema.index({ status: 1, featured: -1, createdAt: -1 });
schemeSchema.index({ category: 1, state: 1, schemeType: 1 });
schemeSchema.index({ verificationStatus: 1 });
schemeSchema.index({
  "name.en": "text",
  "name.hi": "text",
  "name.gu": "text",
  "shortDescription.en": "text",
  "description.en": "text",
  keywords: "text",
  aliases: "text",
  tags: "text",
});

module.exports = mongoose.model("Scheme", schemeSchema);
