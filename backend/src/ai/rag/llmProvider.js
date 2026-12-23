const env = require("../../config/env");
const { buildSystemPrompt } = require("../prompts/systemPrompt");
const quotaManager = require("../cloudflare/quotaManager");

function isLlmConfigured() {
  if (env.aiProvider === "cloudflare") {
    return Boolean(env.cloudflareAccountId && env.cloudflareApiToken);
  }
  if (env.aiProvider === "openai") {
    return Boolean(env.openaiApiKey);
  }
  return Boolean(env.geminiApiKey);
}

function buildContextBlock(retrievedItems, language) {
  return retrievedItems
    .map(({ doc }, idx) => {
      const title = doc.title?.[language] || doc.title?.en || doc.slug;
      const p = doc.structuredPayload || {};
      const pick = (obj) =>
        obj && typeof obj === "object" ? obj[language] || obj.en || "" : obj || "";
      const pickArr = (obj) =>
        obj && typeof obj === "object"
          ? obj[language]?.length
            ? obj[language]
            : obj.en || []
          : [];

      return JSON.stringify({
        rank: idx + 1,
        type: doc.contentType,
        slug: doc.slug,
        title,
        state: doc.state,
        governmentLevel: doc.governmentLevel,
        department: doc.department,
        verificationStatus: doc.verificationStatus,
        lastVerifiedAt: doc.lastVerifiedAt,
        description: pick(p.description) || pick(p.shortDescription),
        eligibility: pick(p.eligibility),
        benefits: pick(p.benefits),
        requiredDocuments: pickArr(p.requiredDocuments),
        applicationSteps: pickArr(p.applicationSteps),
        fees: pick(p.fees),
        processingTime: pick(p.processingTime),
        officialApplicationUrl: p.officialApplicationUrl,
        officialSources: doc.officialSources,
      });
    })
    .join("\n");
}

async function generateWithLlm({
  userMessage,
  history = [],
  retrievedItems = [],
  language = "en",
  responseLength = "standard",
}) {
  if (!isLlmConfigured() || retrievedItems.length === 0) {
    return null;
  }

  const systemPrompt = buildSystemPrompt(language);
  const contextBlock = buildContextBlock(retrievedItems, language);
  const lengthHint =
    responseLength === "concise"
      ? "Keep the response concise (under 220 words)."
      : responseLength === "detailed"
      ? "Provide thorough step-by-step details."
      : "Keep the response clear, structured, and moderately concise.";

  const recentHistory = (history || [])
    .slice(-4)
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");

  const fullUserPrompt = `${lengthHint}\n\nCONTEXT:\n${contextBlock}\n\nRECENT CONVERSATION:\n${recentHistory}\n\nUSER QUESTION:\n${userMessage}`;

  if (env.aiProvider === "cloudflare") {
    if (!quotaManager.canSpendNeurons()) {
      return null;
    }

    const topSlug = retrievedItems[0]?.doc?.slug || "";
    const cacheKey = `${language}:${responseLength}:${topSlug}:${String(userMessage)
      .trim()
      .toLowerCase()}`;
    if (!history || history.length === 0) {
      const cached = quotaManager.getCachedAnswer(cacheKey);
      if (cached) return cached;
    }

    const model = env.cloudflareLlmModel || "@cf/zai-org/glm-4.7-flash";
    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
      env.cloudflareAccountId
    )}/ai/v1/chat/completions`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.cloudflareApiToken}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: 2048,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: fullUserPrompt },
          ],
        }),
        signal: controller.signal,
      });

      if (res.status === 429) {
        quotaManager.markQuotaExhausted();
        return null;
      }
      if (!res.ok) return null;

      const json = await res.json();
      const text = json?.choices?.[0]?.message?.content;
      const tokens = json?.usage?.total_tokens || 0;
      const neurons = json?.usage?.neurons || 0;
      quotaManager.recordUsage({ neurons: neurons || 1, type: "llm" });

      if (!text || !String(text).trim()) {
        return null;
      }

      const result = {
        text: String(text).trim(),
        tokens,
        provider: "cloudflare",
        model,
      };
      if (!history || history.length === 0) {
        quotaManager.setCachedAnswer(cacheKey, result);
      }
      return result;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    if (env.aiProvider === "openai" && env.openaiApiKey) {
      const model = env.aiModel || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.openaiApiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: fullUserPrompt },
          ],
        }),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json = await res.json();
      const text = json?.choices?.[0]?.message?.content;
      const tokens = json?.usage?.total_tokens || 0;
      return text ? { text: text.trim(), tokens, provider: "openai", model } : null;
    }

    if (env.geminiApiKey) {
      const model = env.aiModel || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: fullUserPrompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
        }),
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      const tokens = json?.usageMetadata?.totalTokenCount || 0;
      return text ? { text: text.trim(), tokens, provider: "gemini", model } : null;
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = {
  isLlmConfigured,
  generateWithLlm,
};
