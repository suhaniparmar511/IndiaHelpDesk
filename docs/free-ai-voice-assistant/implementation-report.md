# IndiaHelpDesk – Free Cloud-Hosted AI Voice Assistant Implementation Report (Cloudflare Workers AI)

## 1. AI Models Selected & Provider Configuration
All paid OpenAI transcription/TTS calls and paid LLM defaults have been replaced with **Cloudflare Workers AI** free-tier open-weight models and **Browser `SpeechSynthesis`**:

| Capability | Provider | Model / API | Cost / Tier |
|---|---|---|---|
| Speech-to-Text (STT) | Cloudflare Workers AI | `@cf/openai/whisper-large-v3-turbo` | Free-tier Neuron allocation (browser `SpeechRecognition` fallback) |
| AI Answer Generation (LLM) | Cloudflare Workers AI | `@cf/zai-org/glm-4.7-flash` | Free-tier Neuron allocation (deterministic RAG fallback when exhausted) |
| Multilingual Embeddings | Cloudflare Workers AI | `@cf/baai/bge-m3` (1024-dim) | Free-tier Neuron allocation (existing MongoDB knowledge base preserved) |
| Text-to-Speech (TTS) | Client Browser | `window.speechSynthesis` | 100% free, OS/browser-dependent |

### Backend Environment Variables
Configured in `backend/.env` (excluded from Git) and documented with placeholders in [backend/.env.example](file:///d:/Btech%20DU/IndiaHelpDesk/backend/.env.example):
- `AI_PROVIDER=cloudflare`
- `VOICE_STT_PROVIDER=cloudflare`
- `VOICE_TTS_PROVIDER=browser`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ASR_MODEL=@cf/openai/whisper-large-v3-turbo`
- `CLOUDFLARE_LLM_MODEL=@cf/zai-org/glm-4.7-flash`

All Cloudflare credentials remain strictly on the Express backend and are never exposed to Next.js client code or API responses.

## 2. Free-Tier Limits & Quota Management
Cloudflare Workers AI enforces a shared free daily allocation of **10,000 Neurons/day** (resetting at `00:00 UTC`).
Implemented in [quotaManager.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/cloudflare/quotaManager.js):
- **Safety Cap:** `DAILY_NEURON_LIMIT = 9500` (500-neuron buffer below 10,000/day).
- **Usage Tracking:** Tracks daily UTC `neuronsUsed`, `asrRequestsToday`, and `llmRequestsToday`.
- **Rate Limiting & Upload Caps:** `aiChatLimiter` (30 requests/min), 10 MB max audio upload, 120s max recording duration, 25–30s upstream timeouts, and a 5-minute TTL response cache (up to 100 entries) for repeat single-turn RAG queries.
- **Graceful Exhaustion Handling:** On `429` or exhausted daily allowance, STT returns `429 FREE_QUOTA_EXHAUSTED` with `fallbackToBrowserStt: true` (preserving the user's session), and LLM generation falls back to the built-in grounded deterministic RAG generator ([responseGenerator.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/rag/responseGenerator.js)) rather than silently switching to any paid API.

## 3. Files Created & Modified
- **Created:** [quotaManager.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/cloudflare/quotaManager.js)
- **Modified (Backend):**
  - [env.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/config/env.js)
  - [.env.example](file:///d:/Btech%20DU/IndiaHelpDesk/backend/.env.example)
  - [voiceService.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/services/voiceService.js) (`@cf/openai/whisper-large-v3-turbo` REST integration + browser TTS)
  - [llmProvider.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/rag/llmProvider.js) (`@cf/zai-org/glm-4.7-flash` OpenAI-compatible chat completions with `max_tokens: 2048`)
  - [embeddings/provider.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/embeddings/provider.js) (optional `@cf/baai/bge-m3` 1024-dim embeddings)
  - [aiController.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/controllers/aiController.js) & [aiRoutes.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/routes/aiRoutes.js) (added `GET /api/ai/status`)
  - [voiceAssistant.test.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/tests/voiceAssistant.test.js)
- **Modified (Frontend):**
  - [aiAssistantService.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/services/aiAssistantService.ts)
  - [useVoiceAssistant.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/hooks/useVoiceAssistant.ts)
  - [VoiceAssistantModal.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/assistant/VoiceAssistantModal.tsx)

## 4. Live Cloudflare & Automated Test Results
### Live Cloudflare Workers AI Verification
1. **ASR (`@cf/openai/whisper-large-v3-turbo`):** Tested live against `api.cloudflare.com` with a 16 kHz WAV file (`32,078` bytes) — returned `HTTP 200`, `transcription_info`, and `usage.neurons: 0.777`.
2. **Embeddings (`@cf/baai/bge-m3`):** Tested live — returned `1024`-dimensional embedding vector.
3. **LLM (`@cf/zai-org/glm-4.7-flash`) across 4 languages with RAG context:**
   - **English (`en`):** Returned grounded answer (`405` chars).
   - **Hindi (`hi`):** Returned grounded Hindi answer (`395` chars).
   - **Marathi (`mr`):** Returned grounded Marathi answer (`468` chars).
   - **Gujarati (`gu`):** Direct single-prompt test returned `200` (`UIDAI વેબસાઇટ (uidai.gov.in) પર જવું જોઈએ.`, `28.32` neurons); in the 4-language RAG loop, `gu` returned `null` (reasoning exceeded `max_tokens: 2048` or 25s timeout on that call), triggering the grounded deterministic RAG fallback cleanly.
   - **Total Neurons Recorded in 4-Language Run:** `146.95 / 9500` daily limit (`9353.05` remaining).

### Automated Test & Build Results
- `npm --prefix backend test`: **Passed** (`29/29` tests across `5` suites, `0` failed, `0` skipped; `voiceAssistant.test.js` uses mocked `global.fetch` for CI isolation alongside the live Cloudflare verification above).
- `npm --prefix frontend run lint`: **Passed** (`0` errors, `5` pre-existing warnings).
- `npm --prefix frontend run build`: **Passed** (`next build` compiled, type-checked, and generated `49/49` routes cleanly).

## 5. TTS Availability & Remaining Limitations
- **Browser TTS:** `window.speechSynthesis` availability for `hi-IN`, `gu-IN`, and `mr-IN` depends on client OS/browser voice packs. When a language voice is missing on a user's device, the UI shows an explicit notice (`No <Language> (<bcp47>) voice installed`) and keeps the text answer visible.
- **No Unlimited Free Usage:** Cloudflare Workers AI is capped at **10,000 Neurons/day** on the free plan. When exhausted, transcription offers browser `SpeechRecognition` fallback and RAG answers fall back to the built-in deterministic template generator.
- **Remaining Paid Dependencies:** **None active** for voice STT, RAG answer generation, or TTS when `AI_PROVIDER=cloudflare`, `VOICE_STT_PROVIDER=cloudflare`, and `VOICE_TTS_PROVIDER=browser` are set.
