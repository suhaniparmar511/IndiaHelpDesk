const mongoose = require("mongoose");
const { USER_STATUSES } = require("../constants");

const adminSchema = new mongoose.Schema(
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
    collection: "admins",
    timestamps: true,
  }
);

adminSchema.index({ status: 1 });

module.exports = mongoose.model("Admin", adminSchema);
