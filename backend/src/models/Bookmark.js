const mongoose = require("mongoose");
const { BOOKMARK_ITEM_TYPES } = require("../constants");

const bookmarkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    itemType: {
      type: String,
      enum: BOOKMARK_ITEM_TYPES,
      required: true,
    },
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    itemSlug: {
      type: String,
      trim: true,
    },
    itemTitle: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

bookmarkSchema.index(
  { user: 1, itemType: 1, itemId: 1 },
  {
    unique: true,
    partialFilterExpression: { itemId: { $exists: true } },
  }
);
bookmarkSchema.index(
  { user: 1, itemType: 1, itemSlug: 1 },
  {
    unique: true,
    partialFilterExpression: { itemSlug: { $exists: true } },
  }
);

module.exports = mongoose.model("Bookmark", bookmarkSchema);
