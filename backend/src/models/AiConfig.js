const mongoose = require("mongoose");
const { SUPPORTED_LANGUAGES } = require("../constants");

const aiConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    enabled: { type: Boolean, default: true },
    supportedLanguages: {
      type: [String],
      enum: SUPPORTED_LANGUAGES,
      default: ["en", "hi", "gu"],
    },
    responseLength: {
      type: String,
      enum: ["concise", "standard", "detailed"],
      default: "standard",
    },
    retrievalLimit: { type: Number, default: 5, min: 1, max: 12 },
    confidenceThreshold: { type: Number, default: 0.15, min: 0, max: 1 },
    suggestedQuestions: {
      type: [String],
      default: [
        "Find government schemes for students.",
        "How to apply for an income certificate?",
        "Government schemes for farmers.",
        "How to apply for a driving licence?",
        "Find scholarships in Gujarat.",
        "What documents are required for a caste certificate?",
      ],
    },
    totalRequests: { type: Number, default: 0 },
    estimatedTokensUsed: { type: Number, default: 0 },
    lastSyncedAt: { type: Date },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  {
    collection: "aiconfigs",
    timestamps: true,
  }
);

module.exports = mongoose.model("AiConfig", aiConfigSchema);
