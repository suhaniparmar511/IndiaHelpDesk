const env = require("../config/env");
const { INDIAN_LANGUAGES, LANGUAGE_BY_CODE } = require("../constants/languages");
const AppError = require("../utils/AppError");
const quotaManager = require("../ai/cloudflare/quotaManager");

const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB

function isCloudflareConfigured() {
  return Boolean(env.cloudflareAccountId && env.cloudflareApiToken);
}

function getSupportedVoiceLanguages() {
  return INDIAN_LANGUAGES;
}

function getVoiceProvidersStatus() {
  const cfReady = isCloudflareConfigured();

  return {
    stt: {
      activeProvider: cfReady ? "cloudflare" : "browser",
      model: env.cloudflareAsrModel || "@cf/openai/whisper-large-v3-turbo",
      cloudflareConfigured: cfReady,
      requiresOpenAiBilling: false,
      browserFallback: true,
    },
    tts: {
      activeProvider: "browser",
      configuredProvider: env.voiceTtsProvider || "browser",
      requiresOpenAiBilling: false,
      browserFallback: true,
    },
    quota: quotaManager.getQuotaStatus(),
  };
}

async function transcribeSpeech({
  fileBuffer,
  mimeType = "audio/webm",
  audioBase64,
  language = "en",
}) {
  const langMeta = LANGUAGE_BY_CODE.get(language) || LANGUAGE_BY_CODE.get("en");

  let buffer = fileBuffer;
  if (!buffer && typeof audioBase64 === "string" && audioBase64.trim()) {
    buffer = Buffer.from(audioBase64.trim(), "base64");
  }

  if (!buffer || buffer.length < 100) {
    throw new AppError(
      "Recorded audio is empty or too short. Please speak clearly and try again.",
      400
    );
  }

  if (buffer.length > MAX_AUDIO_BYTES) {
    throw new AppError(
      "Audio recording exceeds the 10 MB limit. Please record a shorter question.",
      400
    );
  }

  if (!isCloudflareConfigured()) {
    throw new AppError(
      "Cloudflare speech recognition is not configured on the server. Please use browser speech recognition or type your question.",
      503,
      { code: "CLOUDFLARE_STT_UNCONFIGURED", fallbackToBrowserStt: true }
    );
  }

  if (!quotaManager.canSpendNeurons()) {
    throw new AppError(
      "Free daily voice transcription allowance has been reached. Please type your question below or try again after 00:00 UTC.",
      429,
      { code: "FREE_QUOTA_EXHAUSTED", fallbackToBrowserStt: true }
    );
  }

  const cleanMime = String(mimeType || "audio/webm").split(";")[0].trim();
  const model = env.cloudflareAsrModel || "@cf/openai/whisper-large-v3-turbo";
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
    env.cloudflareAccountId
  )}/ai/run/${model}`;

  if (env.nodeEnv === "development") {
    console.info("[voice:debug] backend_file_received", {
      sizeBytes: buffer.length,
      mimeType: cleanMime,
      language: langMeta.code,
      bcp47: langMeta.bcp47,
      model,
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.cloudflareApiToken}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        audio: buffer.toString("base64"),
        task: "transcribe",
        language: langMeta.code,
      }),
    });

    if (env.nodeEnv === "development") {
      console.info("[voice:debug] cloudflare_asr_response", {
        status: res.status,
        ok: res.ok,
        model,
      });
    }

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        throw new AppError(
          "Speech transcription service authentication failed. Please contact the administrator.",
          502
        );
      }
      if (res.status === 429) {
        quotaManager.markQuotaExhausted();
        throw new AppError(
          "Free daily voice transcription allowance has been reached. Please type your question below or try again later.",
          429,
          { code: "FREE_QUOTA_EXHAUSTED", fallbackToBrowserStt: true }
        );
      }
      if (res.status === 400 || res.status === 415) {
        throw new AppError(
          "Unsupported or unreadable audio format. Please try recording again.",
          400
        );
      }
      throw new AppError(
        "Speech transcription service is temporarily unavailable. Please try again or type your question.",
        502,
        { code: "CLOUDFLARE_STT_ERROR", fallbackToBrowserStt: true }
      );
    }

    const json = await res.json();
    const result = json?.result || {};
    const transcript = String(result.text || "").trim();

    if (result.usage?.neurons) {
      quotaManager.recordUsage({ neurons: result.usage.neurons, type: "asr" });
    } else {
      quotaManager.recordUsage({ neurons: 1, type: "asr" });
    }

    if (env.nodeEnv === "development") {
      console.info("[voice:debug] transcription_parsed", {
        transcriptLength: transcript.length,
        language: langMeta.code,
        model,
      });
    }

    if (!transcript) {
      throw new AppError(
        "No clear speech was detected in the recording. Please try speaking again.",
        422
      );
    }

    return {
      provider: "cloudflare",
      model,
      fallback: false,
      language: langMeta.code,
      bcp47: langMeta.bcp47,
      transcript,
      quota: quotaManager.getQuotaStatus(),
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err && err.name === "AbortError") {
      throw new AppError(
        "Speech transcription timed out. Please try a shorter recording.",
        504,
        { code: "CLOUDFLARE_STT_TIMEOUT", fallbackToBrowserStt: true }
      );
    }
    throw new AppError(
      "Unable to reach speech transcription service. You can use browser speech recognition or type your question.",
      502,
      { code: "CLOUDFLARE_STT_UNREACHABLE", fallbackToBrowserStt: true }
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function synthesizeSpeech({ text, language = "en", speakingRate = 1.0 }) {
  const langMeta = LANGUAGE_BY_CODE.get(language) || LANGUAGE_BY_CODE.get("en");
  const rate = Math.min(Math.max(Number(speakingRate) || 1.0, 0.5), 2.0);
  const cleanText = String(text || "").trim().slice(0, 3000);

  if (!cleanText) {
    throw new AppError("Text is required for speech synthesis", 400);
  }

  return {
    provider: "browser",
    fallback: true,
    language: langMeta.code,
    bcp47: langMeta.bcp47,
    speakingRate: rate,
    audioContentBase64: null,
    mimeType: null,
  };
}

module.exports = {
  getSupportedVoiceLanguages,
  getVoiceProvidersStatus,
  transcribeSpeech,
  synthesizeSpeech,
};
