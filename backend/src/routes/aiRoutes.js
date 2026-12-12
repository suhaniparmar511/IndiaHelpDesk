const express = require("express");
const { z } = require("zod");
const rateLimit = require("express-rate-limit");
const aiController = require("../controllers/aiController");
const validate = require("../middleware/validate");
const { authenticateUser, optionalAuth } = require("../middleware/auth");
const { SUPPORTED_LANGUAGES } = require("../constants");
const { objectIdSchema } = require("../validators/commonSchemas");

const router = express.Router();

const aiChatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many AI requests. Please wait a moment and try again.",
  },
});

const chatBodySchema = z.object({
  message: z.string().trim().min(1, "Message is required").max(1500),
  language: z.enum(SUPPORTED_LANGUAGES).optional().default("en"),
  conversationId: objectIdSchema.optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      })
    )
    .max(12)
    .optional()
    .default([]),
});

const feedbackBodySchema = z.object({
  type: z.enum([
    "helpful",
    "not_helpful",
    "incorrect_info",
    "broken_link",
    "missing_info",
  ]),
  comment: z.string().trim().max(1500).optional().default(""),
  question: z.string().trim().max(500).optional().default(""),
  answerPreview: z.string().trim().max(500).optional().default(""),
});

const idParamSchema = z.object({ id: objectIdSchema });

router.post(
  "/chat",
  aiChatLimiter,
  optionalAuth,
  validate(chatBodySchema),
  aiController.chat
);
router.post(
  "/chat/stream",
  aiChatLimiter,
  optionalAuth,
  validate(chatBodySchema),
  aiController.chatStream
);
router.post(
  "/feedback",
  aiChatLimiter,
  optionalAuth,
  validate(feedbackBodySchema),
  aiController.submitFeedback
);

// Saved conversation history requires registered user login & enforces ownership
router.get("/conversations", authenticateUser, aiController.listConversations);
router.get(
  "/conversations/:id",
  authenticateUser,
  validate(idParamSchema, "params"),
  aiController.getConversation
);
router.delete(
  "/conversations/:id",
  authenticateUser,
  validate(idParamSchema, "params"),
  aiController.deleteConversation
);

module.exports = router;
