const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "",
  dbName: "india_helpdesk",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  aiProvider: process.env.AI_PROVIDER || "cloudflare",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  aiModel: process.env.AI_MODEL || "gemini-2.5-flash",
  aiEmbeddingModel: process.env.AI_EMBEDDING_MODEL || "text-embedding-004",
  cloudflareAccountId: process.env.CLOUDFLARE_ACCOUNT_ID || "",
  cloudflareApiToken: process.env.CLOUDFLARE_API_TOKEN || "",
  cloudflareAsrModel:
    process.env.CLOUDFLARE_ASR_MODEL || "@cf/openai/whisper-large-v3-turbo",
  cloudflareLlmModel:
    process.env.CLOUDFLARE_LLM_MODEL || "@cf/zai-org/glm-4.7-flash",
  voiceSttProvider: process.env.VOICE_STT_PROVIDER || "cloudflare",
  voiceTtsProvider: process.env.VOICE_TTS_PROVIDER || "browser",
  localSttUrl: process.env.LOCAL_STT_URL || "http://127.0.0.1:8001",
  aiNavigationConfidenceThreshold:
    Number(process.env.AI_NAVIGATION_CONFIDENCE_THRESHOLD) || 0.55,
};

module.exports = env;
