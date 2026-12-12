const guideService = require("../services/guideService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { resolveLanguage } = require("../utils/language");

const list = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const { items, pagination } = await guideService.listGuides({
    query: req.query,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Service guides retrieved successfully",
    data: items,
    pagination,
  });
});

const getBySlug = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const guide = await guideService.getGuideBySlug({
    slug: req.params.slug,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Service guide retrieved successfully",
    data: guide,
  });
});

const getById = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const guide = await guideService.getGuideById({
    id: req.params.id,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Service guide retrieved successfully",
    data: guide,
  });
});

const getByServiceId = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const guides = await guideService.getGuidesByServiceId({
    serviceId: req.params.serviceId,
    lang,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Service guides retrieved successfully",
    data: guides,
  });
});

const create = asyncHandler(async (req, res) => {
  const guide = await guideService.createGuide(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Service guide created successfully",
    data: guide,
  });
});

const update = asyncHandler(async (req, res) => {
  const guide = await guideService.updateGuide(
    req.params.id,
    req.body,
    req.user
  );
  return sendSuccess(res, {
    message: "Service guide updated successfully",
    data: guide,
  });
});

const remove = asyncHandler(async (req, res) => {
  const result = await guideService.deleteGuide(req.params.id, req.user);
  return sendSuccess(res, {
    message: "Service guide deleted successfully",
    data: result,
  });
});

module.exports = {
  list,
  getBySlug,
  getById,
  getByServiceId,
  create,
  update,
  remove,
};
