const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const env = require("../config/env");
const { INDIAN_LANGUAGES, LANGUAGE_BY_CODE } = require("../constants/languages");
const AppError = require("../utils/AppError");
const quotaManager = require("../ai/cloudflare/quotaManager");

const execFileAsync = promisify(execFile);
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB

const SILENCE_HALLUCINATIONS = new Set([
  "thank you",
  "thank you.",
  "thank you!",
  "thanks",
  "thanks.",
  "thank you for watching",
  "thank you for watching.",
  "thanks for watching",
  "thanks for watching.",
  "bye",
  "bye.",
  "you",
  ".",
  "...",
]);

function resolveFfmpegPath() {
  const candidates = [
    process.env.FFMPEG_BIN,
    "ffmpeg",
    "C:\\ffmpeg\\bin\\ffmpeg.exe",
  ].filter(Boolean);

  for (const bin of candidates) {
    if (bin === "ffmpeg") return bin;
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

function getExtFromMime(mimeType = "") {
  const lower = String(mimeType).toLowerCase();
  if (lower.includes("mp4") || lower.includes("m4a")) return ".m4a";
  if (lower.includes("ogg")) return ".ogg";
  if (lower.includes("wav")) return ".wav";
  if (lower.includes("mpeg") || lower.includes("mp3")) return ".mp3";
  return ".webm";
}

function computeWavRms(wavBuffer) {
  if (!wavBuffer || wavBuffer.length <= 44) return 0;
  let sumSq = 0;
  const samples = Math.floor((wavBuffer.length - 44) / 2);
  if (samples <= 0) return 0;
  for (let i = 44; i + 1 < wavBuffer.length; i += 2) {
    const sample = wavBuffer.readInt16LE(i) / 32768;
    sumSq += sample * sample;
  }
  return Math.sqrt(sumSq / samples);
}

async function normalizeAudioToWav(buffer, mimeType) {
  const ffmpegBin = resolveFfmpegPath();
  if (!ffmpegBin) {
    return { buffer, normalized: false, durationSec: null, rawRms: null };
  }

  const id = crypto.randomUUID();
  const inPath = path.join(os.tmpdir(), `ihd-in-${id}${getExtFromMime(mimeType)}`);
  const rawWavPath = path.join(os.tmpdir(), `ihd-raw-${id}.wav`);
  const outPath = path.join(os.tmpdir(), `ihd-out-${id}.wav`);

  try {
    await fs.promises.writeFile(inPath, buffer);
    await execFileAsync(
      ffmpegBin,
      ["-y", "-i", inPath, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", "-f", "wav", rawWavPath],
      { timeout: 15000 }
    );
    const rawWavBuffer = await fs.promises.readFile(rawWavPath);
    const rawRms = computeWavRms(rawWavBuffer);

    await execFileAsync(
      ffmpegBin,
      [
        "-y",
        "-i",
        rawWavPath,
        "-af",
        "highpass=f=80,dynaudnorm=f=150:g=15",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-c:a",
        "pcm_s16le",
        "-f",
        "wav",
        outPath,
      ],
      { timeout: 15000 }
    );
    const wavBuffer = await fs.promises.readFile(outPath);
    const pcmBytes = Math.max(0, wavBuffer.length - 44);
    const durationSec = Number((pcmBytes / 32000).toFixed(2));
    return { buffer: wavBuffer, normalized: true, durationSec, rawRms };
  } catch {
    // If ffmpeg fails (e.g., synthetic test buffer), fall back to original buffer
    return { buffer, normalized: false, durationSec: null, rawRms: null };
  } finally {
    fs.promises.unlink(inPath).catch(() => {});
    fs.promises.unlink(rawWavPath).catch(() => {});
    fs.promises.unlink(outPath).catch(() => {});
  }
}

function isLikelyWhisperHallucination(transcript, result, rawRms) {
  const clean = String(transcript || "").trim().toLowerCase();
  if (!clean) return true;

  if (typeof rawRms === "number" && rawRms < 0.0003) {
    return true;
  }

  if (SILENCE_HALLUCINATIONS.has(clean)) {
    const segments = Array.isArray(result?.segments) ? result.segments : [];
    const avgLogprob =
      segments.length > 0 ? Number(segments[0].avg_logprob ?? 0) : -1;
    const noSpeechProb =
      segments.length > 0 ? Number(segments[0].no_speech_prob ?? 0) : 1;
    if (noSpeechProb > 0.6 || avgLogprob < -0.65) {
      return true;
    }
  }

  return false;
}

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
  const { buffer: preparedBuffer, normalized, durationSec, rawRms } =
    await normalizeAudioToWav(buffer, cleanMime);
  const model = env.cloudflareAsrModel || "@cf/openai/whisper-large-v3-turbo";
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
    env.cloudflareAccountId
  )}/ai/run/${model}`;

  if (env.nodeEnv === "development") {
    console.info("[voice:debug] backend_file_received", {
      sizeBytes: buffer.length,
      preparedBytes: preparedBuffer.length,
      normalizedToWav: normalized,
      durationSec,
      rawRms,
      mimeType: cleanMime,
      language: langMeta.code,
      bcp47: langMeta.bcp47,
      model,
    });
  }

  if (typeof rawRms === "number" && rawRms < 0.0003) {
    throw new AppError(
      "No clear speech was detected in the recording. Please check your microphone and try again.",
      422
    );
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
        audio: preparedBuffer.toString("base64"),
        task: "transcribe",
        language: langMeta.code,
        initial_prompt:
          "Indian government services query: Aadhaar card, PAN card, income certificate, driving licence, ration card, passport, scholarship.",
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
    if (!json || typeof json !== "object" || typeof json.result !== "object" || json.result === null) {
      if (env.nodeEnv === "development") {
        console.warn("[voice:debug] cloudflare_unexpected_response", {
          topKeys: json && typeof json === "object" ? Object.keys(json) : typeof json,
        });
      }
      throw new AppError(
        "Speech transcription service returned an unexpected response format.",
        502
      );
    }

    const result = json.result;
    const transcript = String(result.text || "").trim();

    if (result.usage?.neurons) {
      quotaManager.recordUsage({ neurons: result.usage.neurons, type: "asr" });
    } else {
      quotaManager.recordUsage({ neurons: 1, type: "asr" });
    }

    if (env.nodeEnv === "development") {
      console.info("[voice:debug] transcription_parsed", {
        transcriptLength: transcript.length,
        durationAfterVad: result?.transcription_info?.duration_after_vad,
        language: langMeta.code,
        model,
      });
    }

    if (!transcript || isLikelyWhisperHallucination(transcript, result, rawRms)) {
      throw new AppError(
        "No clear speech was detected in the recording. Please speak clearly into your microphone and try again.",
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
