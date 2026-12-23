# IndiaHelpDesk – OpenAI Voice Assistant Implementation Report

## 1. Models and Providers Used
- **Voice Recording**: Browser `MediaRecorder` API (`audio/webm;codecs=opus` / `audio/ogg` / `audio/mp4`) with `echoCancellation` and `noiseSuppression`.
- **Speech-to-Text (STT)**: OpenAI Audio Transcriptions API (`POST https://api.openai.com/v1/audio/transcriptions`) using **`gpt-transcribe`** (configurable via `OPENAI_TRANSCRIPTION_MODEL`, avoiding deprecated `whisper-1`).
  - Sends ISO-639-1 language hints (`en`, `hi`, `gu`, `mr`) and Indian government service terminology context (`prompt`).
- **AI Answer Generation**: Reuses the existing IndiaHelpDesk RAG pipeline ([chatService.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/assistant/chatService.js), [queryAnalyzer.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/retrieval/queryAnalyzer.js), [retriever.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/retrieval/retriever.js), [responseGenerator.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/rag/responseGenerator.js)).
- **Text-to-Speech (TTS)**:
  1. **Google Cloud TTS** (when `GOOGLE_CLOUD_TTS_API_KEY` is configured) for native Indian-accent voices (`en-IN`, `hi-IN`, `gu-IN`, `mr-IN`).
  2. **OpenAI TTS** (`gpt-4o-mini-tts` via `POST https://api.openai.com/v1/audio/speech`, configurable via `OPENAI_TTS_MODEL` & `OPENAI_TTS_VOICE`) when `OPENAI_API_KEY` is configured.
  3. **Browser `window.speechSynthesis`** automatic fallback if server TTS is unavailable, ensuring text answers always remain visible.

## 2. API Endpoints Created / Reused
- `POST /api/ai/voice/transcribe` — Accepts `multipart/form-data` audio uploads via `multer` (memory-only, 10 MB cap, audio MIME filter), forwards to OpenAI `gpt-transcribe`, and returns the editable transcript.
- `POST /api/ai/voice/speak` — Generates MP3 audio (base64) via Google Cloud TTS or OpenAI TTS, or returns clean browser `speechSynthesis` fallback metadata.
- `GET /api/ai/voice/languages` — Returns the 4 supported languages (`en`, `hi`, `gu`, `mr`).
- `GET /api/ai/voice/providers` — Reports configured STT/TTS provider status without exposing API keys.
- `POST /api/ai/chat` — Reused existing RAG endpoint for grounded answers and conversation context.

## 3. Languages Tested & Observations
- **Automated Integration & Script Tests**: Verified `en`, `hi`, `gu`, and `mr` across `GET /api/ai/voice/languages`, `POST /api/ai/voice/transcribe` (mocked OpenAI `gpt-transcribe` multipart request), `detectLanguage()`, and `POST /api/ai/chat`.
- **Transcription Accuracy & TTS Quality Observations**:
  - `gpt-transcribe` supports code-switching (e.g., Gujarati-English, Hindi-English) and domain prompts for government terms (`Aadhaar`, `PM-KISAN`, `DigiLocker`, `Ration Card`).
  - OpenAI TTS (`gpt-4o-mini-tts`) handles Hindi, Gujarati, and Marathi text but has English-leaning prosody compared to dedicated Google Cloud `hi-IN`/`gu-IN`/`mr-IN` WaveNet voices; both are supported and configurable via `VOICE_TTS_PROVIDER`.
  - Live microphone recording accuracy with real regional accents and background noise requires testing in the running browser with a configured `OPENAI_API_KEY` in `backend/.env`.

## 4. Security Measures
- `OPENAI_API_KEY` and `GOOGLE_CLOUD_TTS_API_KEY` are stored strictly in `backend/.env` and never exposed to the frontend.
- Raw audio is buffered in memory (`multer.memoryStorage()`), never written to temporary disk files or stored in MongoDB, and never logged.
- File size is capped at 10 MB, MIME types are validated, requests are rate-limited (`aiChatLimiter`), and upstream OpenAI/Google calls enforce strict `AbortController` timeouts (15s–25s).

## 5. Known Limitations
- Live browser `MediaRecorder` transcription requires a valid `OPENAI_API_KEY` in `backend/.env`.
- If server TTS fails or is unconfigured, the frontend falls back to browser `speechSynthesis` (quality depends on OS/browser voice packs), while keeping the full text answer visible.

## 6. Test Results
- `npm --prefix frontend run i18n:audit`: **Passed** (`478/478` keys across `en`, `hi`, `gu`, `mr`).
- `npm --prefix backend test`: **29/29 tests passed** across 5 suites (including [voiceAssistant.test.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/tests/voiceAssistant.test.js)).
- `npm --prefix frontend run lint`: **0 errors** (5 pre-existing warnings in unrelated admin/layout files).
- `npm --prefix frontend run build`: **Passed** (49/49 routes compiled).
