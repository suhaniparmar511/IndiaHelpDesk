const Geography = require("../models/Geography");
const INDIA_GEOGRAPHY = require("../data/indiaGeography");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const listGeography = asyncHandler(async (req, res) => {
  const filter = { isActive: { $ne: false } };
  if (req.query.type === "state" || req.query.type === "ut") {
    filter.type = req.query.type;
  }

  let items = await Geography.find(filter).sort({ type: 1, name: 1 }).lean();

  if (items.length === 0) {
    items = INDIA_GEOGRAPHY.filter((g) =>
      req.query.type ? g.type === req.query.type : true
    );
  }

  return sendSuccess(res, {
    message: "Geography coverage retrieved successfully",
    data: items,
  });
});

module.exports = {
  listGeography,
};
