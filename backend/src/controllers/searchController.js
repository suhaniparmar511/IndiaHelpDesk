const searchService = require("../services/searchService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { resolveLanguage } = require("../utils/language");

const search = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const { results, pagination } = await searchService.unifiedSearch({
    query: req.query,
    lang,
  });
  return sendSuccess(res, {
    message: "Search completed successfully",
    data: results,
    pagination,
  });
});

const suggestions = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const data = await searchService.getSearchSuggestions({
    query: req.query,
    lang,
  });
  return sendSuccess(res, {
    message: "Search suggestions retrieved successfully",
    data,
  });
});

module.exports = {
  search,
  suggestions,
};
