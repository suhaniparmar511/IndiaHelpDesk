const serviceService = require("../services/serviceService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { resolveLanguage } = require("../utils/language");

const list = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const { items, pagination } = await serviceService.listServices({
    query: req.query,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Services retrieved successfully",
    data: items,
    pagination,
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const categories = await serviceService.getServiceCategories({ lang });
  return sendSuccess(res, {
    message: "Service categories retrieved successfully",
    data: categories,
  });
});

const getFeatured = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const items = await serviceService.getFeaturedServices({
    lang,
    limit: req.query.limit,
  });
  return sendSuccess(res, {
    message: "Featured services retrieved successfully",
    data: items,
  });
});

const getByCategorySlug = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const { items, pagination } = await serviceService.getServicesByCategorySlug({
    categorySlug: req.params.categorySlug,
    query: req.query,
    lang,
    user: req.user,
  });
  return sendSuccess(res, {
    message: "Category services retrieved successfully",
    data: items,
    pagination,
  });
});

const getBySlug = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const service = await serviceService.getServiceBySlug({
    slug: req.params.slug,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Service retrieved successfully",
    data: service,
  });
});

const getById = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const service = await serviceService.getServiceById({
    id: req.params.id,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Service retrieved successfully",
    data: service,
  });
});

const create = asyncHandler(async (req, res) => {
  const service = await serviceService.createService(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Service created successfully",
    data: service,
  });
});

const update = asyncHandler(async (req, res) => {
  const service = await serviceService.updateService(
    req.params.id,
    req.body,
    req.user
  );
  return sendSuccess(res, {
    message: "Service updated successfully",
    data: service,
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const service = await serviceService.updateServiceStatus(
    req.params.id,
    req.body.status,
    req.user
  );
  return sendSuccess(res, {
    message: "Service status updated successfully",
    data: service,
  });
});

const updateVerification = asyncHandler(async (req, res) => {
  const service = await serviceService.updateServiceVerification(
    req.params.id,
    req.body.verificationStatus,
    req.user
  );
  return sendSuccess(res, {
    message: "Service verification status updated successfully",
    data: service,
  });
});

const remove = asyncHandler(async (req, res) => {
  const result = await serviceService.deleteService(req.params.id, req.user);
  return sendSuccess(res, {
    message: "Service deleted successfully",
    data: result,
  });
});

const bulkImport = asyncHandler(async (req, res) => {
  const result = await serviceService.bulkImportServices(
    {
      items: req.body.items,
      dryRun: Boolean(req.body.dryRun),
    },
    req.user
  );
  return sendSuccess(res, {
    statusCode: result.dryRun ? 200 : 201,
    message: result.dryRun
      ? "Bulk import validation preview generated"
      : "Bulk import completed",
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
  bulkImport,
};
