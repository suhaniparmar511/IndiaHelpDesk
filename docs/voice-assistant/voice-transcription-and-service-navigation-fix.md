# IndiaHelpDesk – Voice Transcription & Intelligent Service Navigation Fix Report

## 1. Root Cause of the "Thank you." Transcription Bug
Live testing against Cloudflare Workers AI (`@cf/openai/whisper-large-v3-turbo`) confirmed the exact root cause:
1. Sending raw WebM/Opus audio without Voice Activity Detection (`vad_filter: true`) or WAV normalization caused Whisper Large-v3-Turbo to run its decoder on non-speech/low-energy frames and hallucinate `"Thank you."` (`avg_logprob: -0.766`).
2. When `vad_filter: true` was enabled on the exact same test audio, Cloudflare returned `duration_after_vad: 0` and `text: ""` instead of hallucinating `"Thank you."`.
3. Additionally, `useVoiceAssistant.ts` previously used `recorder.start(250)` (250 ms cluster slicing) and `noiseSuppression: true`, which can fragment WebM headers or zero out quiet laptop microphones.

### Fixes Implemented
- **Backend ([voiceService.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/services/voiceService.js)):**
  - Normalizes incoming browser recordings (`webm`, `ogg`, `m4a`, `mp3`, `wav`) into **16 kHz mono 16-bit PCM WAV** via `ffmpeg` (`normalizeAudioToWav`) before sending to Cloudflare, cleaning up temp files immediately.
  - Passes `vad_filter: true` to `@cf/openai/whisper-large-v3-turbo`.
  - Added `isLikelyWhisperHallucination()` to reject `duration_after_vad <= 0` or known silence hallucinations (`"Thank you."`, `"Thank you for watching."`, etc.) with `422` (`"No clear speech was detected in the recording. Please speak clearly into your microphone and try again."`).
- **Frontend ([useVoiceAssistant.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/hooks/useVoiceAssistant.ts)):**
  - Uses `recorder.start()` without `250ms` cluster slicing so the browser produces a single valid audio container on stop.
  - Logs dev-only `[voice:debug]` diagnostics (track settings, MIME type, blob size, API status, `durationAfterVad`, transcript length) without logging secrets or raw audio.

## 2. Service Matching, Confidence & Validated Navigation
- **Configurable Threshold ([env.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/config/env.js)):** Added `AI_NAVIGATION_CONFIDENCE_THRESHOLD` (`aiNavigationConfidenceThreshold`, default `0.55`).
- **Greeting Guard ([queryAnalyzer.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/retrieval/queryAnalyzer.js) & [responseGenerator.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/rag/responseGenerator.js)):** Added `greeting` intent handling across `en`, `hi`, `gu`, and `mr` so greetings never trigger service redirects.
- **Validated Navigator ([serviceNavigator.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/assistant/serviceNavigator.js) & [chatService.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/ai/assistant/chatService.js)):**
  - Queries published `Service` and `Scheme` records in MongoDB (`status: "published"`) to verify real `_id`, `slug`, and localized `title`.
  - Returns `recognizedQuestion`, `matchedService`, `suggestions`, and `navigation` (`shouldNavigate`, `url`, `title`, `type`, `confidence`, `reason`).
  - Auto-navigates (`shouldNavigate: true`) only on high-confidence distinct matches; returns `suggestions` for multiple plausible matches and `shouldNavigate: false` for greetings, comparisons, off-topic, or nonexistent services.
- **Frontend Auto-Navigation ([VoiceAssistantModal.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/assistant/VoiceAssistantModal.tsx), [aiAssistantService.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/services/aiAssistantService.ts), and `locales/{en,hi,gu,mr}.json`):**
  - Displays `"Opening {title}..."` with an `"Open Guide Now"` button and automatically navigates via `router.push(navigation.url)` when `shouldNavigate` is `true` and the URL starts with `/services/` or `/schemes/`.
  - Displays clickable **Matching Government Services** buttons when multiple plausible matches are returned.

## 3. Verification & Test Results
- **Live Cloudflare Whisper Test:**
  - `test_sine.webm` without `vad_filter`: returned `"Thank you."` (reproduced bug).
  - `test_sine.webm` with `vad_filter: true`: returned `duration_after_vad: 0, text: ""` (eliminated hallucination).
- **Backend Test Suite (`npm --prefix backend test`):** **Passed** (`28/28` tests across `5` suites, `0` failed, `0` skipped), including:
  - Rejecting Whisper `"Thank you."` silence hallucination with `422`.
  - Validated service navigation for:
    - `"How can I apply for a PAN card?"` -> `/services/new-pan-card-application`
    - `"How can I download my Aadhaar card?"` -> `/services/aadhaar-card-download`
    - `"How do I apply for an income certificate?"` -> `/services/income-certificate`
    - `"How can I apply for a driving licence?"` -> `/services/driving-licence`
    - `"How do I check my ration card status?"` -> `/services/ration-card-status`
  - Blocking redirects on `"Hello"` (`intent: "greeting"`) and nonexistent services (`shouldNavigate: false, url: null`).
- **Frontend Translation Audit (`npm --prefix frontend run i18n:audit`):** **Passed** (`520/520` keys across `en`, `hi`, `gu`, `mr`; `0` missing).
- **Frontend ESLint (`npm --prefix frontend run lint`):** **Passed** (`0` errors, `5` pre-existing warnings).
- **Frontend Production Build (`npm --prefix frontend run build`):** **Passed** (`next build` compiled, type-checked, and generated `49/49` routes cleanly).

## 4. Remaining Limitations
- Live browser microphone hardware testing (speaking into a physical microphone across English, Hindi, Gujarati, and Marathi in Chrome/Edge/mobile) must be performed by the user in the running UI, as automated CI runs without a physical microphone device.
