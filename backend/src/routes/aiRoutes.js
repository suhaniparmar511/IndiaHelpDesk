const express = require("express");
const { z } = require("zod");
const rateLimit = require("express-rate-limit");
const multer = require("multer");
const aiController = require("../controllers/aiController");
const voiceController = require("../controllers/voiceController");
const validate = require("../middleware/validate");
const AppError = require("../utils/AppError");
const { authenticateUser, optionalAuth } = require("../middleware/auth");
const { AI_SUPPORTED_LANGUAGES } = require("../constants");
const { objectIdSchema } = require("../validators/commonSchemas");

const router = express.Router();

const ALLOWED_AUDIO_MIMES = [
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/m4a",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/flac",
  "video/webm",
  "application/octet-stream",
];

const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
  fileFilter: (_req, file, cb) => {
    const baseMime = String(file.mimetype || "").split(";")[0].toLowerCase();
    if (baseMime.startsWith("audio/") || ALLOWED_AUDIO_MIMES.includes(baseMime)) {
      cb(null, true);
    } else {
      cb(new AppError("Unsupported audio file format", 400));
    }
  },
});

function handleAudioUpload(req, res, next) {
  const contentType = String(req.headers["content-type"] || "");
  if (!contentType.includes("multipart/form-data")) {
    return next();
  }
  return audioUpload.any()(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(new AppError("Audio file exceeds the 10 MB limit", 400));
      }
      return next(new AppError(err.message, 400));
    }
    return next(err);
  });
}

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
  language: z.enum(AI_SUPPORTED_LANGUAGES).optional().default("en"),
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

const transcribeBodySchema = z.object({
  audioBase64: z.string().min(10).max(4000000),
  language: z.enum(AI_SUPPORTED_LANGUAGES).optional().default("en"),
  encoding: z
    .enum(["WEBM_OPUS", "LINEAR16", "OGG_OPUS", "MP3"])
    .optional()
    .default("WEBM_OPUS"),
  sampleRateHertz: z.number().int().min(8000).max(48000).optional().default(48000),
});

const speakBodySchema = z.object({
  text: z.string().trim().min(1, "Text is required").max(3000),
  language: z.enum(AI_SUPPORTED_LANGUAGES).optional().default("en"),
  speakingRate: z.number().min(0.5).max(2.0).optional().default(1.0),
});

router.get("/status", aiController.getStatus);
router.get("/voice/languages", voiceController.getLanguages);
router.get("/voice/providers", voiceController.getProviders);
router.post(
  "/voice/transcribe",
  aiChatLimiter,
  optionalAuth,
  handleAudioUpload,
  voiceController.transcribe
);
router.post(
  "/voice/speak",
  aiChatLimiter,
  optionalAuth,
  validate(speakBodySchema),
  voiceController.speak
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
