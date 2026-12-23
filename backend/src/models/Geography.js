const mongoose = require("mongoose");

const geographySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["state", "ut"],
      required: true,
    },
    code: { type: String, trim: true, default: "" },
    capital: { type: String, trim: true, default: "" },
    officialPortalName: { type: String, trim: true, default: "" },
    officialPortalUrl: { type: String, trim: true, default: "" },
    districts: [
      {
        _id: false,
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, trim: true, lowercase: true },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

geographySchema.index({ type: 1, name: 1 });
geographySchema.index({ isActive: 1 });

module.exports = mongoose.model("Geography", geographySchema);
