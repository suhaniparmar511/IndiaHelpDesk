const authService = require("../services/authService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const registerUser = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Registration successful",
    data: result,
  });
});

const loginUser = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: "Login successful",
    data: result,
  });
});

const loginAdmin = asyncHandler(async (req, res) => {
  const result = await authService.loginAdmin(req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: "Admin login successful",
    data: result,
  });
});

const logout = asyncHandler(async (_req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: "Logged out successfully",
    data: null,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const payload =
    req.accountType === "admin"
      ? authService.sanitizeAdmin(req.user)
      : authService.sanitizeUser(req.user);

  return sendSuccess(res, {
    statusCode: 200,
    message: "Authenticated account retrieved",
    data: payload,
  });
});

module.exports = {
  registerUser,
  loginUser,
  loginAdmin,
  logout,
  getMe,
};
