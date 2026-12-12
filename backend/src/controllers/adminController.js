const adminService = require("../services/adminService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const getStats = asyncHandler(async (_req, res) => {
  const stats = await adminService.getDashboardStats();
  return sendSuccess(res, {
    message: "Admin dashboard statistics retrieved",
    data: stats,
  });
});

const getContentOverview = asyncHandler(async (_req, res) => {
  const overview = await adminService.getContentOverview();
  return sendSuccess(res, {
    message: "Content overview retrieved",
    data: overview,
  });
});

const getMonthlyGrowth = asyncHandler(async (_req, res) => {
  const growth = await adminService.getMonthlyGrowth();
  return sendSuccess(res, {
    message: "Monthly growth analytics retrieved",
    data: growth,
  });
});

const getCategoryDistribution = asyncHandler(async (_req, res) => {
  const distribution = await adminService.getCategoryDistribution();
  return sendSuccess(res, {
    message: "Category distribution retrieved",
    data: distribution,
  });
});

const getStateDistribution = asyncHandler(async (_req, res) => {
  const distribution = await adminService.getStateDistribution();
  return sendSuccess(res, {
    message: "State distribution retrieved",
    data: distribution,
  });
});

const getVerificationStatus = asyncHandler(async (_req, res) => {
  const status = await adminService.getVerificationStatusBreakdown();
  return sendSuccess(res, {
    message: "Verification status breakdown retrieved",
    data: status,
  });
});

const getRecentActivity = asyncHandler(async (req, res) => {
  const logs = await adminService.getRecentActivity(req.query.limit);
  return sendSuccess(res, {
    message: "Recent admin activity retrieved",
    data: logs,
  });
});

const getRecentContent = asyncHandler(async (req, res) => {
  const content = await adminService.getRecentContent(req.query.limit);
  return sendSuccess(res, {
    message: "Recent content retrieved",
    data: content,
  });
});

const listAdmins = asyncHandler(async (_req, res) => {
  const admins = await adminService.listAdmins();
  return sendSuccess(res, {
    message: "Admin accounts retrieved",
    data: admins,
  });
});

const createAdmin = asyncHandler(async (req, res) => {
  const admin = await adminService.createAdmin(req.body, req.user);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Admin account created successfully",
    data: admin,
  });
});

const removeAdmin = asyncHandler(async (req, res) => {
  const result = await adminService.removeAdmin(req.params.id, req.user);
  return sendSuccess(res, {
    message: "Admin account removed successfully",
    data: result,
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const { items, pagination } = await adminService.listUsers({
    query: req.query,
  });
  return sendSuccess(res, {
    message: "Users retrieved successfully",
    data: items,
    pagination,
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserStatus(
    req.params.id,
    req.body.status,
    req.user
  );
  return sendSuccess(res, {
    message: "User status updated successfully",
    data: user,
  });
});

module.exports = {
  getStats,
  getContentOverview,
  getMonthlyGrowth,
  getCategoryDistribution,
  getStateDistribution,
  getVerificationStatus,
  getRecentActivity,
  getRecentContent,
  listAdmins,
  createAdmin,
  removeAdmin,
  listUsers,
  updateUserStatus,
};
