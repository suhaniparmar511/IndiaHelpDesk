const mongoose = require("mongoose");
const { FEEDBACK_STATUSES } = require("../constants");

const feedbackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    relatedService: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      default: null,
    },
    source: {
      type: String,
      enum: ["website", "ai_assistant"],
      default: "website",
    },
    aiFeedbackType: {
      type: String,
      enum: [
        "helpful",
        "not_helpful",
        "incorrect_info",
        "broken_link",
        "missing_info",
      ],
    },
    status: {
      type: String,
      enum: FEEDBACK_STATUSES,
      default: "open",
    },
  },
  { timestamps: true }
);

feedbackSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Feedback", feedbackSchema);
