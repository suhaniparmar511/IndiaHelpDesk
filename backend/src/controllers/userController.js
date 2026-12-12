const userService = require("../services/userService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const getProfile = asyncHandler(async (req, res) => {
  const profile = await userService.getUserProfile(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: "User profile retrieved successfully",
    data: profile,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const profile = await userService.updateUserProfile(req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: "User profile updated successfully",
    data: profile,
  });
});

module.exports = {
  getProfile,
  updateProfile,
};
