const Bookmark = require("../models/Bookmark");
const Service = require("../models/Service");
const Scheme = require("../models/Scheme");
const AppError = require("../utils/AppError");
const { serializeScheme, serializeService } = require("./serializer");

async function listUserBookmarks(userId, lang = "en") {
  const bookmarks = await Bookmark.find({ user: userId }).sort({
    createdAt: -1,
  });

  const serviceIds = bookmarks
    .filter((b) => b.itemType === "service" && b.itemId)
    .map((b) => b.itemId);
  const schemeIds = bookmarks
    .filter((b) => b.itemType === "scheme" && b.itemId)
    .map((b) => b.itemId);

  const [services, schemes] = await Promise.all([
    serviceIds.length > 0
      ? Service.find({ _id: { $in: serviceIds } }).populate("category")
      : [],
    schemeIds.length > 0
      ? Scheme.find({ _id: { $in: schemeIds } }).populate("category")
      : [],
  ]);

  const serviceMap = new Map(services.map((s) => [s._id.toString(), s]));
  const schemeMap = new Map(schemes.map((s) => [s._id.toString(), s]));

  return bookmarks.map((b) => {
    const idStr = b.itemId ? b.itemId.toString() : null;
    const item = idStr
      ? b.itemType === "service"
        ? serializeService(serviceMap.get(idStr), lang)
        : serializeScheme(schemeMap.get(idStr), lang)
      : null;

    return {
      id: b._id,
      itemType: b.itemType,
      itemId: b.itemId || null,
      itemSlug: b.itemSlug || item?.slug || null,
      itemTitle: b.itemTitle || item?.title || item?.name || null,
      item,
      createdAt: b.createdAt,
    };
  });
}

async function createBookmark(userId, { itemType, itemId, itemSlug, itemTitle }) {
  const Model = itemType === "service" ? Service : Scheme;

  if (itemId) {
    const target = await Model.findById(itemId);
    if (!target) {
      throw new AppError(`Referenced ${itemType} does not exist`, 404);
    }

    const existing = await Bookmark.findOne({ user: userId, itemType, itemId });
    if (existing) {
      throw new AppError("Item is already bookmarked", 409);
    }

    return Bookmark.create({
      user: userId,
      itemType,
      itemId,
      itemSlug: target.slug,
      itemTitle: itemTitle || target.title?.en || target.name?.en,
    });
  }

  // Slug-based bookmark (resolves DB itemId if present, otherwise stores slug)
  const targetBySlug = await Model.findOne({ slug: itemSlug });
  const dupFilter = targetBySlug
    ? { user: userId, itemType, itemId: targetBySlug._id }
    : { user: userId, itemType, itemSlug };

  const existing = await Bookmark.findOne(dupFilter);
  if (existing) {
    throw new AppError("Item is already bookmarked", 409);
  }

  return Bookmark.create({
    user: userId,
    itemType,
    ...(targetBySlug ? { itemId: targetBySlug._id } : {}),
    itemSlug,
    itemTitle:
      itemTitle ||
      targetBySlug?.title?.en ||
      targetBySlug?.name?.en ||
      itemSlug,
  });
}

async function deleteBookmark(userId, bookmarkId) {
  const doc = await Bookmark.findOneAndDelete({
    _id: bookmarkId,
    user: userId,
  });
  if (!doc) {
    throw new AppError("Bookmark not found", 404);
  }
  return { id: doc._id };
}

module.exports = {
  listUserBookmarks,
  createBookmark,
  deleteBookmark,
};
