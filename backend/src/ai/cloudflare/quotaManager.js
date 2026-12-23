const DAILY_NEURON_LIMIT = Number(process.env.CLOUDFLARE_DAILY_NEURON_LIMIT) || 9500;

const state = {
  utcDate: new Date().toISOString().slice(0, 10),
  neuronsUsed: 0,
  asrRequests: 0,
  llmRequests: 0,
  quotaExhausted: false,
};

const responseCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;

function rollDayIfNeeded() {
  const today = new Date().toISOString().slice(0, 10);
  if (state.utcDate !== today) {
    state.utcDate = today;
    state.neuronsUsed = 0;
    state.asrRequests = 0;
    state.llmRequests = 0;
    state.quotaExhausted = false;
  }
}

function canSpendNeurons() {
  rollDayIfNeeded();
  return !state.quotaExhausted && state.neuronsUsed < DAILY_NEURON_LIMIT;
}

function recordUsage({ neurons = 0, type = "llm" } = {}) {
  rollDayIfNeeded();
  const amount = Number(neurons);
  if (Number.isFinite(amount) && amount > 0) {
    state.neuronsUsed = Number((state.neuronsUsed + amount).toFixed(4));
  }
  if (type === "asr") state.asrRequests += 1;
  if (type === "llm") state.llmRequests += 1;
  if (state.neuronsUsed >= DAILY_NEURON_LIMIT) {
    state.quotaExhausted = true;
  }
}

function markQuotaExhausted() {
  rollDayIfNeeded();
  state.quotaExhausted = true;
}

function getQuotaStatus() {
  rollDayIfNeeded();
  return {
    utcDate: state.utcDate,
    dailyNeuronLimit: DAILY_NEURON_LIMIT,
    neuronsUsed: state.neuronsUsed,
    neuronsRemaining: Math.max(0, Number((DAILY_NEURON_LIMIT - state.neuronsUsed).toFixed(2))),
    asrRequestsToday: state.asrRequests,
    llmRequestsToday: state.llmRequests,
    quotaExhausted: state.quotaExhausted,
  };
}

function getCachedAnswer(cacheKey) {
  const entry = responseCache.get(cacheKey);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(cacheKey);
    return null;
  }
  return entry.value;
}

function setCachedAnswer(cacheKey, value) {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(cacheKey, {
    value,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

module.exports = {
  canSpendNeurons,
  recordUsage,
  markQuotaExhausted,
  getQuotaStatus,
  getCachedAnswer,
  setCachedAnswer,
};
