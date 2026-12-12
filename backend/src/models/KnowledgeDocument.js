const mongoose = require("mongoose");
const { VERIFICATION_STATUSES } = require("../constants");
const { multilingualStringSchema } = require("./subSchemas");

const knowledgeSourceRefSchema = new mongoose.Schema(
  {
    _id: false,
    id: { type: mongoose.Schema.Types.ObjectId, ref: "OfficialSource" },
    title: { type: String, trim: true, default: "" },
    url: { type: String, trim: true, default: "" },
    domain: { type: String, trim: true, default: "" },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "unverified",
    },
    lastVerifiedAt: { type: Date },
  },
  { _id: false }
);

const knowledgeDocumentSchema = new mongoose.Schema(
  {
    contentId: { type: mongoose.Schema.Types.ObjectId, required: true },
    contentType: {
      type: String,
      enum: ["service", "scheme"],
      required: true,
    },
    slug: { type: String, required: true, trim: true, lowercase: true },
    title: { type: multilingualStringSchema, default: () => ({}) },
    category: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
      slug: { type: String, trim: true, default: "" },
      name: { type: multilingualStringSchema, default: () => ({}) },
    },
    department: { type: String, trim: true, default: "" },
    governmentLevel: {
      type: String,
      enum: ["central", "state", "local"],
      default: "central",
    },
    state: { type: String, trim: true, default: "All India" },
    beneficiaryGroup: { type: String, trim: true, default: "" },
    searchableText: { type: String, default: "" },
    structuredPayload: { type: mongoose.Schema.Types.Mixed, default: {} },
    officialSources: { type: [knowledgeSourceRefSchema], default: [] },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "unverified",
    },
    lastVerifiedAt: { type: Date },
    embedding: { type: [Number], default: [] },
    embeddingModel: { type: String, trim: true, default: "" },
    syncStatus: {
      type: String,
      enum: ["indexed", "pending", "failed"],
      default: "pending",
    },
    syncError: { type: String, trim: true, default: "" },
    lastIndexedAt: { type: Date },
  },
  {
    collection: "knowledgedocuments",
    timestamps: true,
  }
);

knowledgeDocumentSchema.index(
  { contentType: 1, contentId: 1 },
  { unique: true }
);
knowledgeDocumentSchema.index({ state: 1, governmentLevel: 1, syncStatus: 1 });
knowledgeDocumentSchema.index({ verificationStatus: 1 });
knowledgeDocumentSchema.index({ searchableText: "text" });

module.exports = mongoose.model("KnowledgeDocument", knowledgeDocumentSchema);
