const mongoose = require("mongoose");
const {
  GOVERNMENT_LEVELS,
  SOURCE_TYPES,
  VERIFICATION_STATUSES,
} = require("../constants");
const { multilingualStringSchema } = require("./subSchemas");

const officialSourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    name: { type: multilingualStringSchema, default: () => ({}) },
    slug: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    url: { type: String, required: true, trim: true },
    domain: { type: String, trim: true, lowercase: true, default: "" },
    description: { type: multilingualStringSchema, default: () => ({}) },
    governmentLevel: {
      type: String,
      enum: GOVERNMENT_LEVELS,
      default: "central",
    },
    sourceType: {
      type: String,
      enum: SOURCE_TYPES,
      default: "officialPortal",
    },
    state: { type: String, trim: true, default: "All India" },
    department: { type: String, trim: true, default: "" },
    sourceCategory: { type: String, trim: true, default: "" },
    relatedServices: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
    relatedSchemes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Scheme" }],
    // Never auto-verified just because a URL exists; only authorized admins may verify.
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "unverified",
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    lastCheckedAt: { type: Date },
    lastVerifiedAt: { type: Date },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

officialSourceSchema.index({ verificationStatus: 1, state: 1 });
officialSourceSchema.index({ domain: 1 });

module.exports = mongoose.model("OfficialSource", officialSourceSchema);
