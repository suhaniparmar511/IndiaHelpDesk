const mongoose = require("mongoose");
const { SUPPORTED_LANGUAGES, USER_STATUSES } = require("../constants");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    preferredLanguage: {
      type: String,
      enum: SUPPORTED_LANGUAGES,
      default: "en",
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "active",
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    collection: "users",
    timestamps: true,
  }
);

userSchema.index({ status: 1 });

module.exports = mongoose.model("User", userSchema);
