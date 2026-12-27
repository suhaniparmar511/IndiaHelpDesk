# IndiaHelpDesk – Microphone Capture & Speech Diagnostic Report

## 1. Actual Root Cause
1. In the previous revision, `startListening` in [useVoiceAssistant.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/hooks/useVoiceAssistant.ts) prioritized browser `SpeechRecognition` (`webkitSpeechRecognition`) over `MediaRecorder`. When `SpeechRecognition` failed to connect to browser speech servers or received no audio events, the timer continued running while zero audio was captured or uploaded.
2. Additionally, without a live Web Audio API `AnalyserNode` meter, a device selector, or a recording preview, users had no visibility into whether their physical microphone was sending live audio signal (`No signal` vs `Detected`).

## 2. Files Changed
- [useVoiceAssistant.ts](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/hooks/useVoiceAssistant.ts):
  - Implemented explicit recording state machine: `IDLE → REQUESTING_PERMISSION → RECORDING → STOPPING → AUDIO_READY → TRANSCRIBING → TRANSCRIBED → ERROR`.
  - Restored `navigator.mediaDevices.getUserMedia()` + `MediaRecorder` as the unified primary recording pipeline (verifying `audioTracks.length > 0`, `track.enabled === true`, and `track.readyState === "live"`).
  - Added Web Audio API `AnalyserNode` (`AudioContext` + `createMediaStreamSource`) to compute real-time RMS input level (`0–100%`) and `signalDetected` without fake animations.
  - Added `enumerateDevices()` physical microphone listing (`audioInputs`) and `selectedDeviceId` selection.
  - Tracked live diagnostic states: `micPermission`, `streamActive`, `trackState`, `trackLabel`, `inputLevel`, `signalDetected`, `chunksReceived`, `audioBlobSize`, and `transcriptionApiStatus`.
- [VoiceAssistantModal.tsx](file:///d:/Btech%20DU/IndiaHelpDesk/frontend/src/components/assistant/VoiceAssistantModal.tsx):
  - Added real-time **Mic Input Level** bar driven by Web Audio API `AnalyserNode`.
  - Added **Physical Microphone** selector dropdown when multiple audio inputs exist.
  - Restored **Your Recording Preview** (`<audio controls src={voice.audioPreviewUrl} />`) for playback verification.
  - Added **Development-Only Microphone Diagnostic Panel** (`process.env.NODE_ENV === "development"`) displaying permission, stream, audio track, input level, state, chunks, audio size, API status, device label, and transcript.

## 3. Automated Verification Results
- `npm --prefix backend test`: **Passed** (`28/28` tests across `5` suites, `0` failed, `0` skipped).
- `npm --prefix frontend run lint`: **Passed** (`0` errors, `5` pre-existing warnings).
- `npm --prefix frontend run build`: **Passed** (`49/49` routes compiled and built cleanly).

## 4. Browser & Hardware Testing Notes
- Automated CI runs without a physical microphone hardware device; therefore, live physical microphone testing in Chrome/Edge on Windows (verifying `Permission: Granted`, `Input Level: Detected`, audible `<audio>` preview playback, and Cloudflare Whisper transcription for English, Hindi, Gujarati, and Marathi) should be verified directly in the browser using the dev diagnostic panel.
- Browser `SpeechRecognition` remains available only as an explicit manual fallback button if the backend returns `503` or `429`.
