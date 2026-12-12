const AiConfig = require("../models/AiConfig");
const Feedback = require("../models/Feedback");
const knowledgeSyncService = require("../ai/retrieval/knowledgeSyncService");
const { getOrCreateAiConfig } = require("../ai/assistant/chatService");
const { recordAdminLog } = require("../services/adminLogService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const getStats = asyncHandler(async (_req, res) => {
  const stats = await knowledgeSyncService.getAiStats();
  return sendSuccess(res, {
    message: "AI knowledge stats retrieved successfully",
    data: stats,
  });
});

const getIndexStatus = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const result = await knowledgeSyncService.getIndexStatusList({
    page,
    limit,
    syncStatus: req.query.syncStatus || undefined,
  });
  return sendSuccess(res, {
    message: "AI index status retrieved successfully",
    data: result.items,
    pagination: result.pagination,
  });
});

const reindex = asyncHandler(async (req, res) => {
  const onlyPending = Boolean(req.body?.onlyPending);
  const summary = await knowledgeSyncService.reindexAll({ onlyPending });

  await recordAdminLog({
    adminId: req.user._id,
    action: "AI_REINDEX",
    entityType: "KnowledgeDocument",
    description: `Reindexed AI knowledge base (indexed: ${summary.indexed}, failed: ${summary.failed})`,
  });

  return sendSuccess(res, {
    message: "AI knowledge base synchronized successfully",
    data: summary,
  });
});

const getConfig = asyncHandler(async (_req, res) => {
  const config = await getOrCreateAiConfig();
  return sendSuccess(res, {
    message: "AI configuration retrieved successfully",
    data: config,
  });
});

const updateConfig = asyncHandler(async (req, res) => {
  await getOrCreateAiConfig();
  const updated = await AiConfig.findOneAndUpdate(
    { key: "default" },
    { ...req.body, updatedBy: req.user._id },
    { returnDocument: "after", runValidators: true }
  );

  await recordAdminLog({
    adminId: req.user._id,
    action: "AI_CONFIG_UPDATE",
    entityType: "AiConfig",
    entityId: updated._id,
    description: "Updated AI Assistant configuration",
  });

  return sendSuccess(res, {
    message: "AI configuration updated successfully",
    data: updated,
  });
});

const listFeedback = asyncHandler(async (_req, res) => {
  const items = await Feedback.find({ source: "ai_assistant" })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return sendSuccess(res, {
    message: "AI feedback retrieved successfully",
    data: items,
  });
});

module.exports = {
  getStats,
  getIndexStatus,
  reindex,
  getConfig,
  updateConfig,
  listFeedback,
};
