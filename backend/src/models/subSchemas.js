const mongoose = require("mongoose");

const multilingualStringSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: "" },
    hi: { type: String, trim: true, default: "" },
    gu: { type: String, trim: true, default: "" },
    mr: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const multilingualRequiredStringSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    hi: { type: String, trim: true, default: "" },
    gu: { type: String, trim: true, default: "" },
    mr: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const multilingualArraySchema = new mongoose.Schema(
  {
    en: [{ type: String, trim: true }],
    hi: [{ type: String, trim: true }],
    gu: [{ type: String, trim: true }],
    mr: [{ type: String, trim: true }],
  },
  { _id: false }
);

module.exports = {
  multilingualStringSchema,
  multilingualRequiredStringSchema,
  multilingualArraySchema,
};
