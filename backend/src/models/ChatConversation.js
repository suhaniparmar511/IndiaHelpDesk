const mongoose = require("mongoose");
const { AI_SUPPORTED_LANGUAGES } = require("../constants");

const chatSourceCitationSchema = new mongoose.Schema(
  {
    _id: false,
    label: { type: String, trim: true, default: "" },
    url: { type: String, trim: true, default: "" },
    verificationStatus: { type: String, trim: true, default: "unverified" },
    lastVerifiedAt: { type: String, trim: true, default: "" },
    relatedTitle: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const chatMessageSchema = new mongoose.Schema(
  {
    _id: false,
    id: { type: String, required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    language: { type: String, enum: AI_SUPPORTED_LANGUAGES, default: "en" },
    sources: { type: [chatSourceCitationSchema], default: [] },
    relatedServiceSlugs: { type: [String], default: [] },
    relatedSchemeSlugs: { type: [String], default: [] },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const chatConversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    sessionId: { type: String, trim: true, default: "" },
    title: { type: String, trim: true, default: "New Conversation", maxlength: 160 },
    language: { type: String, enum: AI_SUPPORTED_LANGUAGES, default: "en" },
    messages: { type: [chatMessageSchema], default: [] },
  },
  {
    collection: "chatconversations",
    timestamps: true,
  }
);

chatConversationSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model("ChatConversation", chatConversationSchema);
