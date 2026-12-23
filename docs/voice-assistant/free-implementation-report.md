# IndiaHelpDesk – Free Multilingual Voice Assistant Implementation Report

## 1. Objective & Summary
Replaced paid OpenAI speech-to-text (`gpt-transcribe`, which failed with `credit_balance_exhausted`) and paid TTS APIs with a **free, hybrid voice assistant** supporting:
- English (`en-IN`)
- Hindi (`hi-IN`)
- Gujarati (`gu-IN`)
- Marathi (`mr-IN`)

All OpenAI `/v1/audio/transcriptions` and `/v1/audio/speech` calls have been removed from [voiceService.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/services/voiceService.js). Voice recording and transcription no longer require `OPENAI_API_KEY` or OpenAI billing.

## 2. Speech-to-Text Models & Hosting Architecture
### Models Selected
| Language | BCP-47 | Model | License | Architecture / Notes |
|---|---|---|---|---|
| English | `en-IN` | `openai/whisper-small` | Apache 2.0 | ~244M parameters; ~0.9 GB FP32 weights (~1.1–2 GB RAM/VRAM) |
| Hindi | `hi-IN` | `theharshithh/open-sarika` | MIT | Whisper Large v3 architecture fine-tuned for Hindi, Gujarati, Marathi |
| Gujarati | `gu-IN` | `theharshithh/open-sarika` | MIT | Preserves native Gujarati script (`task="transcribe"`) |
| Marathi | `mr-IN` | `theharshithh/open-sarika` | MIT | Preserves native Devanagari script (`task="transcribe"`) |

### Hosting Method
- **Self-Hosted Local Python Microservice:** [server.py](file:///d:/Btech%20DU/IndiaHelpDesk/backend/voice-stt/server.py) (FastAPI + Uvicorn + Hugging Face `transformers` + `torch` + `ffmpeg`).
- **Lazy Loading & Memory Safety:** Loads only the requested model on demand and evicts any previously loaded model (`gc.collect()`) before loading another, avoiding loading both `whisper-small` and `open-sarika` into RAM simultaneously.
- **Audio Normalization:** Converts browser `MediaRecorder` uploads (`webm`, `ogg`, `m4a`, `mp3`, `wav`) into 16 kHz mono PCM WAV via `ffmpeg` and deletes temporary files immediately in a `finally` block.
- **Browser Fallback:** When `LOCAL_STT_URL` is offline (`503 LOCAL_STT_UNAVAILABLE`), [useVoiceAssistant.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/hooks/useVoiceAssistant.ts) and [VoiceAssistantModal.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/assistant/VoiceAssistantModal.tsx) offer a one-click **Use Browser Speech Recognition** fallback (`SpeechRecognition` / `webkitSpeechRecognition`) configured with `en-IN`, `hi-IN`, `gu-IN`, or `mr-IN`.

### Hardware Requirements & Observed Environment
- **Observed Local Host:** Python `3.13.9`, `torch 2.13.0+cpu` (`cuda: False`), `4` CPU cores, `61.0 GB` free disk space on `D:\`, `ffmpeg` available at `C:\ffmpeg\bin\ffmpeg.exe`.
- **Requirements:**
  - `openai/whisper-small`: Runs comfortably on CPU (4 cores, ~2 GB free RAM).
  - `theharshithh/open-sarika`: Based on Whisper Large v3 (~3–6 GB RAM on CPU; GPU with ≥6 GB VRAM recommended for low-latency production inference).
  - **Note:** `transformers`, `accelerate`, and `sentencepiece` are listed in [requirements.txt](file:///d:/Btech%20DU/IndiaHelpDesk/backend/voice-stt/requirements.txt) and must be installed before starting the local Python STT server (`uvicorn server:app --host 127.0.0.1 --port 8001`).

## 3. Free Text-to-Speech (Browser `SpeechSynthesis`)
- [voiceService.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/services/voiceService.js) (`synthesizeSpeech`) defaults to `{ provider: "browser", fallback: true }`.
- [useVoiceAssistant.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/hooks/useVoiceAssistant.ts) listens to `window.speechSynthesis.getVoices()` + `voiceschanged`, filters voices matching `en-IN`, `hi-IN`, `gu-IN`, or `mr-IN` (or language prefix), and exposes:
  - Play, Pause, Resume, Stop, Replay
  - Voice selector dropdown
  - Playback speed control (`0.85x`, `1.0x`, `1.15x`, `1.3x`)
- **Honest Availability Handling:** If no voice is installed on the user's device/browser for the selected language (common for Gujarati `gu-IN` or Marathi `mr-IN` on desktop OSes without language packs), the UI displays a clear notice (`No <Language> (<bcp47>) voice installed`) and keeps the full text response visible.

## 4. Browser Limitations
- **Web Speech API (`SpeechRecognition` fallback):** Only available in Chromium-based browsers (Chrome, Edge); relies on the browser vendor's speech service; Gujarati and Marathi recognition accuracy depends on browser/OS support.
- **`SpeechSynthesis`:** Voice availability and naturalness depend entirely on OS/browser TTS voices installed on the client device.
- **`MediaRecorder`:** Safari/iOS prefers `audio/mp4`, whereas Chrome/Firefox prefer `audio/webm;codecs=opus`; `pickSupportedRecorderMime()` handles this automatically.

## 5. AI Answer-Generation Costs & Remaining Paid Dependencies
- **Voice Recording, STT & TTS:** **100% Free** (no OpenAI billing, no Google Cloud TTS/STT billing).
- **AI Answer Generation ([llmProvider.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/rag/llmProvider.js)):**
  - Uses the existing IndiaHelpDesk RAG pipeline (`/api/ai/chat`).
  - Configured via `AI_PROVIDER=gemini` (`GEMINI_API_KEY`, which offers a free tier with rate limits or paid usage) or optional `AI_PROVIDER=openai` (`OPENAI_API_KEY`).
  - When no external LLM key is configured, it automatically falls back to the **free built-in deterministic RAG generator** ([responseGenerator.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/rag/responseGenerator.js)).
  - **Free Local LLM Alternative (Proposed):** To make generative phrasing 100% local/free with zero external API keys, `llmProvider.js` can be pointed at a local **Ollama** instance (`http://127.0.0.1:11434/api/chat`) running `qwen2.5:3b` or `gemma2:2b`.

## 6. Test & Build Results
- **Backend Test Suite (`npm --prefix backend test`):** **Passed** (`29/29` tests across `5` suites, `0` failed, `0` skipped). Note: `voiceAssistant.test.js` validates empty audio rejection, `LOCAL_STT_UNAVAILABLE` (`503` + `fallbackToBrowserStt: true`), routing (`en` -> `openai/whisper-small`, `gu`/`hi` -> `theharshithh/open-sarika`), and browser TTS response using mocked `global.fetch` for the local STT endpoint.
- **Python STT Server Syntax (`python -m py_compile backend/voice-stt/server.py`):** **Passed** (`exit 0`). Real audio end-to-end model inference requires installing [requirements.txt](file:///d:/Btech%20DU/IndiaHelpDesk/backend/voice-stt/requirements.txt) and running `uvicorn server:app --host 127.0.0.1 --port 8001`.
- **Frontend ESLint (`npm --prefix frontend run lint`):** **Passed** (`0` errors, `5` pre-existing warnings).
- **Frontend Production Build (`npm --prefix frontend run build`):** **Passed** (`next build` compiled, type-checked, and generated `49/49` routes cleanly).
