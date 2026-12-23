const chatService = require("../ai/assistant/chatService");
const env = require("../config/env");
const { isLlmConfigured } = require("../ai/rag/llmProvider");
const quotaManager = require("../ai/cloudflare/quotaManager");
const voiceService = require("../services/voiceService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const getStatus = asyncHandler(async (_req, res) => {
  const voiceStatus = voiceService.getVoiceProvidersStatus();
  return sendSuccess(res, {
    statusCode: 200,
    message: "AI provider status retrieved",
    data: {
      llm: {
        provider: env.aiProvider,
        model:
          env.aiProvider === "cloudflare"
            ? env.cloudflareLlmModel
            : env.aiModel,
        configured: isLlmConfigured(),
        requiresOpenAiBilling: env.aiProvider === "openai",
      },
      stt: voiceStatus.stt,
      tts: voiceStatus.tts,
      quota: quotaManager.getQuotaStatus(),
    },
  });
});

const chat = asyncHandler(async (req, res) => {
  const result = await chatService.handleChat({
    message: req.body.message,
    language: req.body.language,
    conversationId: req.body.conversationId,
    history: req.body.history,
    user: req.user || null,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: "AI response generated successfully",
    data: result,
  });
});

const chatStream = asyncHandler(async (req, res) => {
  const result = await chatService.handleChat({
    message: req.body.message,
    language: req.body.language,
    conversationId: req.body.conversationId,
    history: req.body.history,
    user: req.user || null,
  });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const text = result.message.content || "";
  const chunkSize = 40;
  for (let i = 0; i < text.length; i += chunkSize) {
    const chunk = text.slice(i, i + chunkSize);
    res.write(`data: ${JSON.stringify({ type: "delta", content: chunk })}\n\n`);
  }
  res.write(`data: ${JSON.stringify({ type: "done", data: result })}\n\n`);
  res.end();
});

const listConversations = asyncHandler(async (req, res) => {
  const items = await chatService.listUserConversations(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: "Conversations retrieved successfully",
    data: items,
  });
});

const getConversation = asyncHandler(async (req, res) => {
  const item = await chatService.getUserConversation(
    req.user._id,
    req.params.id
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: "Conversation retrieved successfully",
    data: item,
  });
});

const deleteConversation = asyncHandler(async (req, res) => {
  const result = await chatService.deleteUserConversation(
    req.user._id,
    req.params.id
  );
  return sendSuccess(res, {
    statusCode: 200,
    message: "Conversation deleted successfully",
    data: result,
  });
});

const submitFeedback = asyncHandler(async (req, res) => {
  const doc = await chatService.submitAiFeedback(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "AI feedback submitted successfully",
    data: doc,
  });
});

module.exports = {
  getStatus,
  chat,
  chatStream,
  listConversations,
  getConversation,
  deleteConversation,
  submitFeedback,
};
