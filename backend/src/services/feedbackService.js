const Feedback = require("../models/Feedback");
const AppError = require("../utils/AppError");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { recordAdminLog } = require("./adminLogService");

async function submitFeedback(data) {
  return Feedback.create(data);
}

async function listFeedback({ query }) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.status) {
    filter.status = query.status;
  }

  const [items, total] = await Promise.all([
    Feedback.find(filter)
      .populate("relatedService", "slug title")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Feedback.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

async function updateFeedbackStatus(id, status, adminUser) {
  const doc = await Feedback.findByIdAndUpdate(
    id,
    { status },
    { returnDocument: "after", runValidators: true }
  );
  if (!doc) {
    throw new AppError("Feedback item not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "STATUS_CHANGE",
    entityType: "Feedback",
    entityId: doc._id,
    description: `Updated feedback '${doc._id}' status to '${status}'`,
  });

  return doc;
}

async function deleteFeedback(id, adminUser) {
  const doc = await Feedback.findByIdAndDelete(id);
  if (!doc) {
    throw new AppError("Feedback item not found", 404);
  }

  await recordAdminLog({
    adminId: adminUser._id,
    action: "DELETE",
    entityType: "Feedback",
    entityId: doc._id,
    description: `Deleted feedback '${doc._id}'`,
  });

  return { id: doc._id };
}

module.exports = {
  submitFeedback,
  listFeedback,
  updateFeedbackStatus,
  deleteFeedback,
};
