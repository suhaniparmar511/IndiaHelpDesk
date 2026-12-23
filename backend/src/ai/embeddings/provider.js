const env = require("../../config/env");

function isProviderConfigured() {
  if (env.aiProvider === "cloudflare") {
    return Boolean(env.cloudflareAccountId && env.cloudflareApiToken);
  }
  if (env.aiProvider === "openai") {
    return Boolean(env.openaiApiKey);
  }
  return Boolean(env.geminiApiKey);
}

async function generateEmbedding(text) {
  const input = String(text || "").trim().slice(0, 6000);
  if (!input || !isProviderConfigured()) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    if (env.aiProvider === "cloudflare" && env.cloudflareAccountId && env.cloudflareApiToken) {
      const model = "@cf/baai/bge-m3";
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
          env.cloudflareAccountId
        )}/ai/run/${model}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${env.cloudflareApiToken}`,
          },
          body: JSON.stringify({ text: [input] }),
          signal: controller.signal,
        }
      );
      if (!res.ok) return null;
      const json = await res.json();
      const values = json?.result?.data?.[0];
      return Array.isArray(values) ? { values, model } : null;
    }

    if (env.aiProvider === "openai" && env.openaiApiKey) {
      const model = env.aiEmbeddingModel || "text-embedding-3-small";
      const res = await fetch("https://api.openai.com/v1/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.openaiApiKey}`,
        },
        body: JSON.stringify({ model, input }),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json = await res.json();
      const values = json?.data?.[0]?.embedding;
      return Array.isArray(values) ? { values, model } : null;
    }

    if (env.geminiApiKey) {
      const model = env.aiEmbeddingModel || "text-embedding-004";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:embedContent?key=${encodeURIComponent(env.geminiApiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: { parts: [{ text: input }] },
        }),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json = await res.json();
      const values = json?.embedding?.values;
      return Array.isArray(values) ? { values, model } : null;
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

module.exports = {
  isProviderConfigured,
  generateEmbedding,
  cosineSimilarity,
};
