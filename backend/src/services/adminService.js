const bcrypt = require("bcryptjs");
const Service = require("../models/Service");
const Scheme = require("../models/Scheme");
const Category = require("../models/Category");
const ServiceGuide = require("../models/ServiceGuide");
const OfficialSource = require("../models/OfficialSource");
const Admin = require("../models/Admin");
const User = require("../models/User");
const Feedback = require("../models/Feedback");
const AdminLog = require("../models/AdminLog");
const AppError = require("../utils/AppError");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { sanitizeAdmin, sanitizeUser } = require("./authService");
const { recordAdminLog } = require("./adminLogService");

async function getDashboardStats() {
  const [
    totalServices,
    publishedServices,
    draftServices,
    archivedServices,
    totalSchemes,
    publishedSchemes,
    draftSchemes,
    totalCategories,
    totalGuides,
    publishedGuides,
    totalRegisteredUsers,
    totalAdmins,
    totalFeedback,
    openFeedback,
    pendingSourceVerifications,
    verifiedSources,
  ] = await Promise.all([
    Service.countDocuments({ status: { $ne: "archived" } }),
    Service.countDocuments({ status: "published" }),
    Service.countDocuments({ status: "draft" }),
    Service.countDocuments({ status: "archived" }),
    Scheme.countDocuments({ status: { $ne: "archived" } }),
    Scheme.countDocuments({ status: "published" }),
    Scheme.countDocuments({ status: "draft" }),
    Category.countDocuments({ status: { $ne: "archived" } }),
    ServiceGuide.countDocuments({ status: { $ne: "archived" } }),
    ServiceGuide.countDocuments({ status: "published" }),
    User.countDocuments(),
    Admin.countDocuments(),
    Feedback.countDocuments(),
    Feedback.countDocuments({ status: "open" }),
    OfficialSource.countDocuments({
      verificationStatus: { $in: ["unverified", "pending", "needs_review"] },
    }),
    OfficialSource.countDocuments({ verificationStatus: "verified" }),
  ]);

  return {
    totalServices,
    publishedServices,
    draftServices,
    archivedServices,
    totalSchemes,
    publishedSchemes,
    draftSchemes,
    totalCategories,
    totalRegisteredUsers,
    totalAdmins,
    totalFeedback,
    openFeedback,
    pendingSourceVerifications,
    verifiedSources,
    totalGuides,
    publishedGuides,
    // Preserve nested keys for backward compatibility
    services: { total: totalServices, published: publishedServices, draft: draftServices },
    schemes: { total: totalSchemes, published: publishedSchemes, draft: draftSchemes },
    categories: { total: totalCategories },
    guides: { total: totalGuides, published: publishedGuides },
    sources: { verified: verifiedSources, pendingVerification: pendingSourceVerifications },
    feedback: { total: totalFeedback, open: openFeedback },
    users: { total: totalRegisteredUsers + totalAdmins, citizens: totalRegisteredUsers, admins: totalAdmins },
  };
}

async function getContentOverview() {
  const [servicesByStatus, schemesByStatus] = await Promise.all([
    Service.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Scheme.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  const toMap = (rows) =>
    rows.reduce((acc, row) => {
      acc[row._id] = row.count;
      return acc;
    }, {});

  const sMap = toMap(servicesByStatus);
  const scMap = toMap(schemesByStatus);

  const publishedContent = (sMap.published || 0) + (scMap.published || 0);
  const draftContent = (sMap.draft || 0) + (scMap.draft || 0);
  const archivedContent = (sMap.archived || 0) + (scMap.archived || 0);

  return {
    totalServices: (sMap.published || 0) + (sMap.draft || 0) + (sMap.archived || 0),
    totalSchemes: (scMap.published || 0) + (scMap.draft || 0) + (scMap.archived || 0),
    publishedContent,
    draftContent,
    archivedContent,
    servicesByStatus,
    schemesByStatus,
  };
}

async function getMonthlyGrowth() {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5);
  sixMonthsAgo.setUTCDate(1);
  sixMonthsAgo.setUTCHours(0, 0, 0, 0);

  const buildPipeline = () => [
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: { date: "$createdAt", timezone: "UTC" } },
          month: { $month: { date: "$createdAt", timezone: "UTC" } },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ];

  const [serviceTrend, schemeTrend, userTrend] = await Promise.all([
    Service.aggregate(buildPipeline()),
    Scheme.aggregate(buildPipeline()),
    User.aggregate(buildPipeline()),
  ]);

  const monthMap = new Map();
  const addToMap = (rows, key) => {
    for (const row of rows) {
      const ym = `${row._id.year}-${String(row._id.month).padStart(2, "0")}`;
      if (!monthMap.has(ym)) {
        monthMap.set(ym, { month: ym, services: 0, schemes: 0, users: 0 });
      }
      monthMap.get(ym)[key] = row.count;
    }
  };

  addToMap(serviceTrend, "services");
  addToMap(schemeTrend, "schemes");
  addToMap(userTrend, "users");

  return Array.from(monthMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );
}

async function getCategoryDistribution() {
  return Service.aggregate([
    { $match: { status: { $ne: "archived" } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "categoryDoc",
      },
    },
    { $unwind: { path: "$categoryDoc", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 0,
        categoryId: "$_id",
        slug: { $ifNull: ["$categoryDoc.slug", "uncategorized"] },
        name: { $ifNull: ["$categoryDoc.name.en", "Uncategorized"] },
        count: 1,
      },
    },
    { $sort: { count: -1, name: 1 } },
  ]);
}

async function getStateDistribution() {
  return Service.aggregate([
    { $match: { status: { $ne: "archived" } } },
    {
      $group: {
        _id: { $ifNull: ["$state", "Unspecified"] },
        count: { $sum: 1 },
      },
    },
    { $project: { _id: 0, state: "$_id", count: 1 } },
    { $sort: { count: -1, state: 1 } },
  ]);
}

async function getVerificationStatusBreakdown() {
  const rows = await OfficialSource.aggregate([
    { $group: { _id: "$verificationStatus", count: { $sum: 1 } } },
  ]);

  const counts = {
    verified: 0,
    pending: 0,
    unverified: 0,
    needs_review: 0,
  };

  for (const row of rows) {
    if (row._id in counts) {
      counts[row._id] = row.count;
    }
  }

  return {
    ...counts,
    total:
      counts.verified + counts.pending + counts.unverified + counts.needs_review,
  };
}

async function getRecentActivity(limit = 15) {
  return AdminLog.find()
    .populate("admin", "name email")
    .sort({ timestamp: -1 })
    .limit(Math.min(50, Number(limit) || 15));
}

async function getRecentContent(limit = 5) {
  const safeLimit = Math.min(20, Math.max(1, Number(limit) || 5));

  const [recentServices, recentSchemes, latestFeedback, pendingSources] =
    await Promise.all([
      Service.find({ status: { $ne: "archived" } })
        .select("title slug state status verificationStatus createdAt")
        .sort({ createdAt: -1 })
        .limit(safeLimit),
      Scheme.find({ status: { $ne: "archived" } })
        .select("name slug state status verificationStatus createdAt")
        .sort({ createdAt: -1 })
        .limit(safeLimit),
      Feedback.find()
        .select("name subject status createdAt")
        .sort({ createdAt: -1 })
        .limit(safeLimit),
      OfficialSource.find({
        verificationStatus: { $in: ["unverified", "pending", "needs_review"] },
      })
        .select("title url state verificationStatus createdAt")
        .sort({ createdAt: -1 })
        .limit(safeLimit),
    ]);

  return {
    recentServices,
    recentSchemes,
    latestFeedback,
    pendingSources,
  };
}

async function listAdmins() {
  const admins = await Admin.find()
    .select("-passwordHash")
    .sort({ createdAt: -1 });
  return admins.map(sanitizeAdmin);
}

async function createAdmin({ name, email, password }, actingAdmin) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const existing = await Admin.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError("An admin account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await Admin.create({
    name,
    email: normalizedEmail,
    passwordHash,
    status: "active",
  });

  await recordAdminLog({
    adminId: actingAdmin._id,
    action: "CREATE_ADMIN",
    entityType: "Admin",
    entityId: admin._id,
    description: `Created admin account '${admin.email}'`,
  });

  return sanitizeAdmin(admin);
}

async function removeAdmin(targetAdminId, actingAdmin) {
  if (targetAdminId === actingAdmin._id.toString()) {
    throw new AppError("Admins cannot delete their own account", 400);
  }

  const target = await Admin.findByIdAndDelete(targetAdminId);
  if (!target) {
    throw new AppError("Admin account not found", 404);
  }

  await recordAdminLog({
    adminId: actingAdmin._id,
    action: "DELETE_ADMIN",
    entityType: "Admin",
    entityId: target._id,
    description: `Removed admin account '${target.email}'`,
  });

  return { id: target._id, email: target.email };
}

async function listUsers({ query }) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.status && ["active", "suspended"].includes(query.status)) {
    filter.status = query.status;
  }

  const [docs, total] = await Promise.all([
    User.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    items: docs.map(sanitizeUser),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

async function updateUserStatus(targetUserId, status, actingAdmin) {
  if (targetUserId === actingAdmin._id.toString() && status !== "active") {
    throw new AppError("Admins cannot suspend their own account", 400);
  }

  const user = await User.findByIdAndUpdate(
    targetUserId,
    { status },
    { returnDocument: "after", runValidators: true }
  ).select("-passwordHash");

  if (!user) {
    throw new AppError("User account not found", 404);
  }

  await recordAdminLog({
    adminId: actingAdmin._id,
    action: "USER_STATUS_CHANGE",
    entityType: "User",
    entityId: user._id,
    description: `Changed user '${user.email}' status to '${status}'`,
  });

  return sanitizeUser(user);
}

module.exports = {
  getDashboardStats,
  getContentOverview,
  getMonthlyGrowth,
  getCategoryDistribution,
  getStateDistribution,
  getVerificationStatusBreakdown,
  getRecentActivity,
  getRecentContent,
  listAdmins,
  createAdmin,
  removeAdmin,
  listUsers,
  updateUserStatus,
};
