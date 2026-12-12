const sourceService = require("../services/sourceService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await sourceService.listSources({
    query: req.query,
  });
  return sendSuccess(res, {
    message: "Official sources retrieved successfully",
    data: items,
    pagination,
  });
});

const getById = asyncHandler(async (req, res) => {
  const source = await sourceService.getSourceById(req.params.id);
  return sendSuccess(res, {
    message: "Official source retrieved successfully",
    data: source,
  });
});

const create = asyncHandler(async (req, res) => {
  const source = await sourceService.createSource(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Official source created successfully",
    data: source,
  });
});

const update = asyncHandler(async (req, res) => {
  const source = await sourceService.updateSource(
    req.params.id,
    req.body,
    req.user
  );
  return sendSuccess(res, {
    message: "Official source updated successfully",
    data: source,
  });
});

const updateVerification = asyncHandler(async (req, res) => {
  const source = await sourceService.updateSourceVerification(
    req.params.id,
    req.body,
    req.user
  );
  return sendSuccess(res, {
    message: "Official source verification updated successfully",
    data: source,
  });
});

const remove = asyncHandler(async (req, res) => {
  const result = await sourceService.deleteSource(req.params.id, req.user);
  return sendSuccess(res, {
    message: "Official source deleted successfully",
    data: result,
  });
});

module.exports = {
  list,
  getById,
  create,
  update,
  updateVerification,
  remove,
};
