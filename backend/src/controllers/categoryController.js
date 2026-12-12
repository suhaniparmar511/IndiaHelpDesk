const categoryService = require("../services/categoryService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { resolveLanguage } = require("../utils/language");

const list = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const categories = await categoryService.listCategories({
    lang,
    status: req.query.status,
    user: req.user,
    raw: req.query.raw === "true",
  });
  return sendSuccess(res, {
    message: "Categories retrieved successfully",
    data: categories,
  });
});

const getBySlug = asyncHandler(async (req, res) => {
  const lang = resolveLanguage(req);
  const category = await categoryService.getCategoryBySlug({
    slug: req.params.slug,
    lang,
    user: req.user,
  });
  return sendSuccess(res, {
    message: "Category retrieved successfully",
    data: category,
  });
});

const create = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Category created successfully",
    data: category,
  });
});

const update = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(
    req.params.id,
    req.body,
    req.user
  );
  return sendSuccess(res, {
    message: "Category updated successfully",
    data: category,
  });
});

const remove = asyncHandler(async (req, res) => {
  const result = await categoryService.deleteCategory(req.params.id, req.user);
  return sendSuccess(res, {
    message: "Category deleted successfully",
    data: result,
  });
});

module.exports = {
  list,
  getBySlug,
  create,
  update,
  remove,
};
