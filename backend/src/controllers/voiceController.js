const AppError = require("../utils/AppError");
const voiceService = require("../services/voiceService");
const { AI_SUPPORTED_LANGUAGES } = require("../constants");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const getLanguages = asyncHandler(async (_req, res) => {
  const languages = voiceService.getSupportedVoiceLanguages();
  return sendSuccess(res, {
    message: "Supported voice languages retrieved",
    data: languages,
  });
});

const getProviders = asyncHandler(async (_req, res) => {
  const providers = voiceService.getVoiceProvidersStatus();
  return sendSuccess(res, {
    message: "Voice providers status retrieved",
    data: providers,
  });
});

const transcribe = asyncHandler(async (req, res) => {
  const uploadedFile =
    req.file || (Array.isArray(req.files) && req.files[0]) || null;

  const rawLang = String(req.body?.language || "en").trim().toLowerCase();
  const language = AI_SUPPORTED_LANGUAGES.includes(rawLang) ? rawLang : "en";

  const result = await voiceService.transcribeSpeech({
    fileBuffer: uploadedFile ? uploadedFile.buffer : undefined,
    mimeType: uploadedFile ? uploadedFile.mimetype : req.body?.mimeType,
    audioBase64: req.body?.audioBase64,
    language,
  });

  if (!result || !String(result.transcript || "").trim()) {
    throw new AppError("No speech detected. Please try again.", 422);
  }

  return res.status(200).json({
    success: true,
    message: "Speech transcribed successfully",
    text: result.transcript,
    language: result.language,
    data: result,
  });
});

const speak = asyncHandler(async (req, res) => {
  const result = await voiceService.synthesizeSpeech(req.body);
  return sendSuccess(res, {
    message: result.fallback
      ? "Browser speech synthesis fallback active"
      : "Speech synthesized successfully",
    data: result,
  });
});

module.exports = {
  getLanguages,
  getProviders,
  transcribe,
  speak,
};
