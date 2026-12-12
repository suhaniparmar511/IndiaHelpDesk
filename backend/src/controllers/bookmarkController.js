const bookmarkService = require("../services/bookmarkService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { resolveLanguage } = require("../utils/language");

const list = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const bookmarks = await bookmarkService.listUserBookmarks(req.user._id, lang);
  return sendSuccess(res, {
    message: "Bookmarks retrieved successfully",
    data: bookmarks,
  });
});

const create = asyncHandler(async (req, res) => {
  const bookmark = await bookmarkService.createBookmark(req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Bookmark saved successfully",
    data: bookmark,
  });
});

const remove = asyncHandler(async (req, res) => {
  const result = await bookmarkService.deleteBookmark(
    req.user._id,
    req.params.id
  );
  return sendSuccess(res, {
    message: "Bookmark removed successfully",
    data: result,
  });
});

module.exports = {
  list,
  create,
  remove,
};
