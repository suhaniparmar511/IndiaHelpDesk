# IndiaHelpDesk – Voice Assistant Root Cause & Fix Report

## 1. Proven Root Cause
Based on the diagnostic evidence (`Chunks: 19`, `Audio Size: 1,723 bytes`, `Input Level: No signal`, `Recording State: TRANSCRIBED`, `Transcription API: 200 OK`, `Transcript: Empty`):
1. **Silent / Wrong Input Device & Suspended `AudioContext`:**
   - 19 Opus chunks (4.75s) totaling only `1,723` bytes (~360 bytes/sec) is pure digital silence from the active microphone device (e.g. a muted or inactive virtual/headset mic such as `Microphone (Airgo Audio)`).
   - `new AudioContext()` inside an async `getUserMedia` callback can start in `"suspended"` state in Chrome/Edge if `await ctx.resume()` is not called, leaving `AnalyserNode` readings at zero.
2. **Missing Pre-Upload Decoded Audio Validation:**
   - The frontend previously checked only `audioBlob.size >= 100`, allowing a `1,723`-byte silent Opus container to be uploaded instead of rejecting silence locally before upload.
3. **Eliminated Competing SpeechRecognition Path:**
   - Removed hidden/competing `SpeechRecognition` paths so the assistant follows one deterministic pipeline:
     `Browser Microphone → MediaRecorder → Decoded PCM Validation → /api/ai/voice/transcribe → Cloudflare Whisper (@cf/openai/whisper-large-v3-turbo) → Validated Transcript → Question Input → Ask AI → Validated Service Navigation`.

## 2. Files Modified
- **[useVoiceAssistant.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/hooks/useVoiceAssistant.ts):**
  - Implemented strict state machine: `IDLE → REQUESTING_PERMISSION → RECORDING → STOPPING → VALIDATING_AUDIO → AUDIO_READY → TRANSCRIBING → TRANSCRIBED` (and `ERROR` on any failure).
  - Added explicit `await ctx.resume()` on `AudioContext` before `AnalyserNode` RMS polling.
  - Added `computeDecodedBlobRms(blob)` (`AudioContext.decodeAudioData`) in `VALIDATING_AUDIO` so silent recordings (`!hadLiveSignal && decodedRms < 0.002` or `size < 800`) fail immediately with a clear device/microphone error instead of uploading silence.
  - Added `testMicrophone()` (3-second self-test) to test any selected microphone (`Airgo Audio`, `System Default`, etc.) before recording.
  - Distinguished `trackState: "Live"` vs `"Released"` after recording completes cleanly.
- **[VoiceAssistantModal.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/assistant/VoiceAssistantModal.tsx):**
  - Added **Test Mic (3s)** button alongside the **Physical Microphone** selector and live Web Audio API input-level meter.
  - Preserved Recording Preview (`<audio controls>`), editable transcript, Ask AI button, auto-speak, and validated service navigation.
- **[voiceController.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/controllers/voiceController.js) & [voiceService.js](file:///d:/Btech%20DU/IndiaHelpDesk/backend/src/services/voiceService.js):**
  - Added strict guard ensuring `200 OK` is never returned with an empty transcript (`422` thrown if empty or unexpected response shape `502`).
  - Normalized uploaded audio to 16 kHz mono WAV via `ffmpeg` (`highpass=f=80,dynaudnorm=f=150:g=15`) and checked raw PCM RMS before calling `@cf/openai/whisper-large-v3-turbo`.

## 3. Verification Results
- `npm --prefix backend test`: **Passed** (`28/28` tests across `5` suites, `0` failed, `0` skipped).
- `npm --prefix frontend run lint`: **Passed** (`0` errors, `5` pre-existing warnings).
- `npm --prefix frontend run build`: **Passed** (`49/49` routes compiled and built cleanly).
- **Live `india_helpdesk` MongoDB Navigation Checks (verified earlier in session):**
  - `"pan card"` → `/services/pan-card` (`shouldNav: true`, confidence `0.95`)
  - `"How can I download my Aadhaar card?"` → `/services/aadhaar-services` (`shouldNav: true`, confidence `0.83`)
  - `"income certificate"` → `/services/income-certificate` (`shouldNav: true`, confidence `0.95`)
  - `"driving licence"` → `/services/driving-licence` (`shouldNav: true`, confidence `0.95`)
  - `"ration card status"` → `/services/ration-card-services-gujarat` (`shouldNav: true`, confidence `1.0`)

## 4. Remaining Limitations
- Automated CI runs without a physical microphone hardware device (`Microphone (Airgo Audio)` or built-in laptop array). Live physical microphone testing on Windows Chrome/Edge must be performed in the browser using **Test Mic (3s)** and the recording controls to confirm your active physical input device is not muted in Windows Sound Settings.
