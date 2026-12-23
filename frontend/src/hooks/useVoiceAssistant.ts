"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { getLanguageMeta, type LanguageCode } from "@/constants/languages";
import { aiAssistantService } from "@/services/aiAssistantService";

export type VoiceInteractionState =
  | "idle"
  | "listening"
  | "processing"
  | "understanding"
  | "responding"
  | "speaking"
  | "completed"
  | "error";

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}
interface BrowserSpeechRecognitionResult {
  0: BrowserSpeechRecognitionAlternative;
  isFinal: boolean;
}
interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}
interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}
interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function pickSupportedRecorderMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "";
}

const IS_DEV = process.env.NODE_ENV === "development";

function devLog(event: string, details?: Record<string, unknown>) {
  if (IS_DEV) {
    console.info(`[voice:debug] ${event}`, details ?? {});
  }
}

export function useVoiceAssistant(language: LanguageCode) {
  const [voiceState, setVoiceState] = useState<VoiceInteractionState>("idle");
  const [transcript, setTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [isSynthesizingAudio, setIsSynthesizingAudio] = useState(false);
  const [allVoices, setAllVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState("");
  const [browserSttActive, setBrowserSttActive] = useState(false);
  const [sttFallbackAvailable, setSttFallbackAvailable] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const recordingSecondsRef = useRef(0);
  const cancelledRef = useRef(false);
  const lastSpokenTextRef = useRef("");
  const lastSpokenLangRef = useRef<LanguageCode>(language);

  const sttSupported =
    typeof window !== "undefined" &&
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined";

  const browserSpeechSupported = getSpeechRecognitionCtor() !== null;

  // Load and listen for browser SpeechSynthesis voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        setAllVoices(list);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const matchingVoices = useMemo(() => {
    const langMeta = getLanguageMeta(language);
    const bcpLower = langMeta.bcp47.toLowerCase();
    const codePrefix = `${langMeta.code.toLowerCase()}-`;
    const exactCode = langMeta.code.toLowerCase();

    const exact = allVoices.filter((v) => v.lang.toLowerCase() === bcpLower);
    const regional = allVoices.filter(
      (v) =>
        v.lang.toLowerCase() !== bcpLower &&
        (v.lang.toLowerCase().startsWith(codePrefix) ||
          v.lang.toLowerCase() === exactCode)
    );
    return [...exact, ...regional];
  }, [allVoices, language]);

  const effectiveSelectedVoiceUri = useMemo(() => {
    if (matchingVoices.length === 0) return "";
    if (matchingVoices.some((v) => v.voiceURI === selectedVoiceUri)) {
      return selectedVoiceUri;
    }
    return matchingVoices[0].voiceURI;
  }, [matchingVoices, selectedVoiceUri]);

  const clearTimerAndStream = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const clearRecordingPreview = useCallback(() => {
    setAudioPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setRecordingSeconds(0);
  }, []);

  const stopAudio = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPaused(false);
    setIsSynthesizingAudio(false);
    setVoiceState((prev) => (prev === "speaking" ? "completed" : prev));
  }, []);

  const cancelListening = useCallback(() => {
    cancelledRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
      setBrowserSttActive(false);
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    clearTimerAndStream();
    clearRecordingPreview();
    setVoiceState("idle");
  }, [clearRecordingPreview, clearTimerAndStream]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
      setBrowserSttActive(false);
      setVoiceState("idle");
      return;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        clearTimerAndStream();
        setVoiceState("idle");
      }
    } else {
      clearTimerAndStream();
      setVoiceState("idle");
    }
  }, [clearTimerAndStream]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      clearTimerAndStream();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearTimerAndStream]);

  const startBrowserSpeechRecognition = useCallback(
    (onTranscribed?: (text: string) => void) => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setVoiceState("error");
        setErrorMessage(
          "Browser SpeechRecognition is not supported here (supported in Chrome/Edge). Please type your question below."
        );
        return;
      }

      stopAudio();
      setErrorMessage("");
      setSttFallbackAvailable(false);
      const langMeta = getLanguageMeta(language);
      const recognition = new Ctor();
      recognition.lang = langMeta.bcp47;
      recognition.continuous = false;
      recognition.interimResults = true;

      let finalText = "";

      recognition.onresult = (event) => {
        let combined = "";
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText = combined;
          }
        }
        setTranscript(combined.trim());
      };

      recognition.onerror = (event) => {
        setBrowserSttActive(false);
        recognitionRef.current = null;
        if (event.error === "not-allowed") {
          setVoiceState("error");
          setErrorMessage(
            "Microphone permission was denied. Please allow microphone access or type your question."
          );
        } else if (event.error === "no-speech") {
          setVoiceState("error");
          setErrorMessage(
            "No speech was detected. Please tap the browser fallback microphone and speak clearly."
          );
        } else {
          setVoiceState("error");
          setErrorMessage(
            `Browser speech recognition error (${event.error}). Note: Gujarati/Marathi browser support varies by browser/OS.`
          );
        }
      };

      recognition.onend = () => {
        setBrowserSttActive(false);
        recognitionRef.current = null;
        setVoiceState("idle");
        const clean = (finalText || "").trim();
        if (clean && onTranscribed) {
          onTranscribed(clean);
        }
      };

      recognitionRef.current = recognition;
      setBrowserSttActive(true);
      setVoiceState("listening");
      recognition.start();
    },
    [language, stopAudio]
  );

  const startListening = useCallback(
    async (onTranscribed?: (text: string) => void) => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state === "recording"
      ) {
        devLog("recording_already_active");
        return;
      }

      setErrorMessage("");
      setSttFallbackAvailable(false);
      stopAudio();
      clearRecordingPreview();
      cancelledRef.current = false;

      if (!sttSupported) {
        if (browserSpeechSupported) {
          startBrowserSpeechRecognition(onTranscribed);
          return;
        }
        setVoiceState("error");
        setErrorMessage(
          "Audio recording is not supported in this browser. Please type your question below."
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
          },
        });
        devLog("microphone_permission_granted");

        mediaStreamRef.current = stream;
        chunksRef.current = [];

        const mimeType = pickSupportedRecorderMime();
        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);

        devLog("mediarecorder_initialized", {
          state: recorder.state,
          mimeType: recorder.mimeType || mimeType || "default",
          language,
        });

        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            chunksRef.current.push(event.data);
          }
        };

        recorder.onstop = async () => {
          const durationSec = recordingSecondsRef.current;
          clearTimerAndStream();
          mediaRecorderRef.current = null;

          if (cancelledRef.current) {
            chunksRef.current = [];
            devLog("recording_cancelled");
            return;
          }

          const recordedMime = recorder.mimeType || mimeType || "audio/webm";
          const audioBlob = new Blob(chunksRef.current, { type: recordedMime });
          chunksRef.current = [];

          devLog("recording_stopped_blob_created", {
            durationSeconds: durationSec,
            blobSize: audioBlob.size,
            mimeType: recordedMime,
          });

          if (audioBlob.size < 100) {
            setVoiceState("error");
            setErrorMessage(
              "Recorded audio was empty. Please tap the microphone and speak clearly."
            );
            return;
          }

          const previewUrl = URL.createObjectURL(audioBlob);
          setAudioPreviewUrl(previewUrl);
          setVoiceState("processing");

          try {
            const res = await aiAssistantService.transcribeVoice(
              audioBlob,
              language
            );
            const cleanText = String(res.transcript || "").trim();
            devLog("transcription_received", {
              provider: res.provider,
              model: res.model,
              transcriptLength: cleanText.length,
            });
            if (!cleanText) {
              setVoiceState("error");
              setErrorMessage(
                "No clear speech was detected. Please try recording again or type your question."
              );
              return;
            }
            setTranscript(cleanText);
            setVoiceState("idle");
            if (onTranscribed) {
              onTranscribed(cleanText);
            }
          } catch (err) {
            let msg =
              "Unable to transcribe your recording. You can type your question below.";
            if (axios.isAxiosError(err)) {
              msg = err.response?.data?.message || msg;
              const fallbackFlag = Boolean(
                err.response?.data?.errors?.fallbackToBrowserStt ||
                  err.response?.status === 503
              );
              if (fallbackFlag && browserSpeechSupported) {
                setSttFallbackAvailable(true);
              }
              devLog("transcription_upload_failed", {
                status: err.response?.status,
                message: msg,
              });
            } else if (err instanceof Error && err.message) {
              msg = err.message;
            }
            setVoiceState("error");
            setErrorMessage(msg);
          }
        };

        recorder.onerror = () => {
          clearTimerAndStream();
          mediaRecorderRef.current = null;
          setVoiceState("error");
          setErrorMessage("Recording failed. Please check your microphone.");
        };

        recordingSecondsRef.current = 0;
        setRecordingSeconds(0);
        setVoiceState("listening");
        timerRef.current = window.setInterval(() => {
          setRecordingSeconds((s) => {
            const next = s + 1;
            recordingSecondsRef.current = next;
            if (s >= 119) {
              stopListening();
              return 120;
            }
            return next;
          });
        }, 1000);

        recorder.start(250);
      } catch (err) {
        clearTimerAndStream();
        setVoiceState("error");
        const name = err instanceof Error ? err.name : "";
        devLog("microphone_permission_error", { errorName: name });
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setErrorMessage(
            "Microphone permission was denied. Please allow microphone access in your browser settings or type your question."
          );
        } else if (name === "NotFoundError") {
          setErrorMessage(
            "No microphone was found on this device. Please type your question below."
          );
        } else {
          setErrorMessage(
            "Unable to access microphone. Please check browser permissions or type your question."
          );
        }
      }
    },
    [
      browserSpeechSupported,
      clearRecordingPreview,
      clearTimerAndStream,
      language,
      startBrowserSpeechRecognition,
      stopAudio,
      stopListening,
      sttSupported,
    ]
  );

  const speakText = useCallback(
    async (text: string, targetLang?: LanguageCode, rateOverride?: number) => {
      const clean = text.replace(/\*\*/g, "").replace(/#+\s*/g, "").trim();
      if (!clean) return;

      const effectiveLang = targetLang || language;
      const effectiveRate = rateOverride ?? playbackRate;
      const langMeta = getLanguageMeta(effectiveLang);

      stopAudio();
      lastSpokenTextRef.current = clean;
      lastSpokenLangRef.current = effectiveLang;

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setVoiceState("completed");
        setErrorMessage(
          "Browser speech synthesis is unavailable on this device. Please read the text answer above."
        );
        return;
      }

      const voices = window.speechSynthesis.getVoices();
      const bcpLower = langMeta.bcp47.toLowerCase();
      const codePrefix = `${langMeta.code.toLowerCase()}-`;
      const exactCode = langMeta.code.toLowerCase();

      const chosenVoice =
        voices.find((v) => v.voiceURI === effectiveSelectedVoiceUri) ||
        voices.find((v) => v.lang.toLowerCase() === bcpLower) ||
        voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith(codePrefix) ||
            v.lang.toLowerCase() === exactCode
        );

      if (!chosenVoice) {
        setVoiceState("completed");
        setErrorMessage(
          `No ${langMeta.label} (${langMeta.bcp47}) voice is installed on this device or browser. You can still read the full answer above.`
        );
        return;
      }

      setVoiceState("speaking");
      setIsPaused(false);
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = chosenVoice.lang || langMeta.bcp47;
      utterance.voice = chosenVoice;
      utterance.rate = effectiveRate;

      utterance.onend = () => {
        setIsPaused(false);
        setVoiceState("completed");
      };
      utterance.onerror = () => {
        setIsPaused(false);
        setVoiceState("completed");
      };

      window.speechSynthesis.speak(utterance);
    },
    [effectiveSelectedVoiceUri, language, playbackRate, stopAudio]
  );

  const pauseAudio = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const resumeAudio = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, []);

  const replayAudio = useCallback(() => {
    if (lastSpokenTextRef.current) {
      speakText(lastSpokenTextRef.current, lastSpokenLangRef.current);
    }
  }, [speakText]);

  return {
    voiceState,
    setVoiceState,
    transcript,
    setTranscript,
    errorMessage,
    setErrorMessage,
    playbackRate,
    setPlaybackRate,
    isPaused,
    recordingSeconds,
    audioPreviewUrl,
    clearRecordingPreview,
    isSynthesizingAudio,
    sttSupported,
    browserSpeechSupported,
    browserSttActive,
    sttFallbackAvailable,
    matchingVoices,
    selectedVoiceUri: effectiveSelectedVoiceUri,
    setSelectedVoiceUri,
    hasVoiceForLanguage: matchingVoices.length > 0,
    startListening,
    startBrowserSpeechRecognition,
    stopListening,
    cancelListening,
    speakText,
    pauseAudio,
    resumeAudio,
    stopAudio,
    replayAudio,
  };
}
