const mongoose = require("mongoose");

const adminLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    action: { type: String, required: true, trim: true },
    entityType: { type: String, required: true, trim: true },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    description: { type: String, trim: true, default: "" },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

adminLogSchema.index({ timestamp: -1 });
adminLogSchema.index({ admin: 1, entityType: 1 });

module.exports = mongoose.model("AdminLog", adminLogSchema);
