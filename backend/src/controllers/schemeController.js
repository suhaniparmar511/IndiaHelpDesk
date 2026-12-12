const schemeService = require("../services/schemeService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { resolveLanguage } = require("../utils/language");

const list = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const { items, pagination } = await schemeService.listSchemes({
    query: req.query,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Schemes retrieved successfully",
    data: items,
    pagination,
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const categories = await schemeService.getSchemeCategories({ lang });
  return sendSuccess(res, {
    message: "Scheme categories retrieved successfully",
    data: categories,
  });
});

const getFeatured = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const items = await schemeService.getFeaturedSchemes({
    lang,
    limit: req.query.limit,
  });
  return sendSuccess(res, {
    message: "Featured schemes retrieved successfully",
    data: items,
  });
});

const getByCategorySlug = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const { items, pagination } = await schemeService.getSchemesByCategorySlug({
    categorySlug: req.params.categorySlug,
    query: req.query,
    lang,
    user: req.user,
  });
  return sendSuccess(res, {
    message: "Category schemes retrieved successfully",
    data: items,
    pagination,
  });
});

const getBySlug = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const scheme = await schemeService.getSchemeBySlug({
    slug: req.params.slug,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Scheme retrieved successfully",
    data: scheme,
  });
});

const getById = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const scheme = await schemeService.getSchemeById({
    id: req.params.id,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Scheme retrieved successfully",
    data: scheme,
  });
});

const create = asyncHandler(async (req, res) => {
  const scheme = await schemeService.createScheme(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Scheme created successfully",
    data: scheme,
  });
});

const update = asyncHandler(async (req, res) => {
  const scheme = await schemeService.updateScheme(
    req.params.id,
    req.body,
    req.user
  );
  return sendSuccess(res, {
    message: "Scheme updated successfully",
    data: scheme,
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const scheme = await schemeService.updateSchemeStatus(
    req.params.id,
    req.body.status,
    req.user
  );
  return sendSuccess(res, {
    message: "Scheme status updated successfully",
    data: scheme,
  });
});

const updateVerification = asyncHandler(async (req, res) => {
  const scheme = await schemeService.updateSchemeVerification(
    req.params.id,
    req.body.verificationStatus,
    req.user
  );
  return sendSuccess(res, {
    message: "Scheme verification status updated successfully",
    data: scheme,
  });
});

const remove = asyncHandler(async (req, res) => {
  const result = await schemeService.deleteScheme(req.params.id, req.user);
  return sendSuccess(res, {
    message: "Scheme deleted successfully",
    data: result,
  });
});

module.exports = {
  list,
  getCategories,
  getFeatured,
  getByCategorySlug,
  getBySlug,
  getById,
  create,
  update,
  updateStatus,
  updateVerification,
  remove,
};
