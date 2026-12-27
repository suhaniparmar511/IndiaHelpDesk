"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { getLanguageMeta, type LanguageCode } from "@/constants/languages";
import { aiAssistantService } from "@/services/aiAssistantService";

export type LiveVoiceStatus =
  | "IDLE"
  | "REQUESTING_PERMISSION"
  | "LISTENING"
  | "TRANSCRIBING"
  | "COMPLETED"
  | "ERROR";

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}
interface BrowserSpeechRecognitionResult {
  0: BrowserSpeechRecognitionAlternative;
  isFinal: boolean;
}
interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}
interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}
interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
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

interface UseLiveVoiceSearchOptions {
  language: LanguageCode;
  onLiveTranscript: (text: string) => void;
  onFinalTranscript: (text: string) => void;
}

export function useLiveVoiceSearch({
  language,
  onLiveTranscript,
  onFinalTranscript,
}: UseLiveVoiceSearchOptions) {
  const [status, setStatus] = useState<LiveVoiceStatus>("IDLE");
  const [errorMessage, setErrorMessage] = useState("");
  const [mode, setMode] = useState<"realtime" | "batch">("realtime");

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const finalizedRef = useRef("");
  const latestCombinedRef = useRef("");
  const cancelledRef = useRef(false);
  const silenceTimerRef = useRef<number | null>(null);
  const onLiveRef = useRef(onLiveTranscript);
  const onFinalRef = useRef(onFinalTranscript);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    onLiveRef.current = onLiveTranscript;
    onFinalRef.current = onFinalTranscript;
  }, [onLiveTranscript, onFinalTranscript]);

  const releaseBatchStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    clearSilenceTimer();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      return;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        releaseBatchStream();
        setStatus("IDLE");
      }
    }
  }, [clearSilenceTimer, releaseBatchStream]);

  const cancelListening = useCallback(() => {
    cancelledRef.current = true;
    clearSilenceTimer();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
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
    releaseBatchStream();
    setStatus("IDLE");
  }, [clearSilenceTimer, releaseBatchStream]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      clearSilenceTimer();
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
      releaseBatchStream();
    };
  }, [clearSilenceTimer, releaseBatchStream]);

  const startBatchFallback = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setStatus("ERROR");
      setErrorMessage(
        "Voice search is not supported in this browser. Please type your search."
      );
      return;
    }

    setMode("batch");
    setStatus("REQUESTING_PERMISSION");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const track = stream.getAudioTracks()[0];
      if (!track || !track.enabled || track.readyState !== "live") {
        stream.getTracks().forEach((t) => t.stop());
        setStatus("ERROR");
        setErrorMessage("No live microphone track found.");
        return;
      }

      mediaStreamRef.current = stream;
      chunksRef.current = [];
      const mimeType = pickSupportedRecorderMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        releaseBatchStream();
        mediaRecorderRef.current = null;
        if (cancelledRef.current) {
          chunksRef.current = [];
          setStatus("IDLE");
          return;
        }
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || mimeType || "audio/webm",
        });
        chunksRef.current = [];
        if (blob.size < 800) {
          setStatus("ERROR");
          setErrorMessage("No speech detected. Please try again.");
          return;
        }

        setStatus("TRANSCRIBING");
        try {
          const res = await aiAssistantService.transcribeVoice(blob, language);
          const clean = String(res.transcript || "").trim();
          if (!clean) {
            setStatus("ERROR");
            setErrorMessage("No speech detected. Please try again.");
            return;
          }
          onLiveRef.current(clean);
          setStatus("COMPLETED");
          onFinalRef.current(clean);
        } catch (err) {
          setStatus("ERROR");
          if (axios.isAxiosError(err)) {
            setErrorMessage(
              err.response?.data?.message ||
                "Unable to transcribe speech. Please try again."
            );
          } else {
            setErrorMessage("Unable to transcribe speech. Please try again.");
          }
        }
      };

      setStatus("LISTENING");
      recorder.start(250);
    } catch (err) {
      releaseBatchStream();
      setStatus("ERROR");
      const name = err instanceof Error ? err.name : "";
      setErrorMessage(
        name === "NotAllowedError" || name === "PermissionDeniedError"
          ? "Microphone permission was denied. Please allow microphone access in your browser."
          : "Unable to access microphone. Please check your device settings."
      );
    }
  }, [language, releaseBatchStream]);

  const startListening = useCallback(() => {
    if (
      status === "REQUESTING_PERMISSION" ||
      status === "LISTENING" ||
      status === "TRANSCRIBING"
    ) {
      stopListening();
      return;
    }

    setErrorMessage("");
    cancelledRef.current = false;
    finalizedRef.current = "";
    latestCombinedRef.current = "";

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      startBatchFallback();
      return;
    }

    setMode("realtime");
    setStatus("REQUESTING_PERMISSION");

    const langMeta = getLanguageMeta(language);
    const recognition = new Ctor();
    recognition.lang = langMeta.bcp47;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setStatus("LISTENING");
    };

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const piece = String(result[0]?.transcript || "").trim();
        if (!piece) continue;
        if (result.isFinal) {
          finalizedRef.current = finalizedRef.current
            ? `${finalizedRef.current} ${piece}`
            : piece;
        } else {
          interim = interim ? `${interim} ${piece}` : piece;
        }
      }
      const combined = [finalizedRef.current, interim]
        .filter(Boolean)
        .join(" ")
        .trim();
      latestCombinedRef.current = combined;
      if (combined) {
        onLiveRef.current(combined);
        // Automatically stop listening ~1.8s after the user finishes speaking
        clearSilenceTimer();
        silenceTimerRef.current = window.setTimeout(() => {
          silenceTimerRef.current = null;
          if (recognitionRef.current) {
            try {
              recognitionRef.current.stop();
            } catch {
              // ignore
            }
          }
        }, 1800);
      }
    };

    recognition.onerror = (event) => {
      clearSilenceTimer();
      recognitionRef.current = null;
      if (event.error === "aborted") {
        setStatus("IDLE");
        return;
      }
      setStatus("ERROR");
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setErrorMessage(
          "Microphone permission denied. Allow microphone access in your browser and try again."
        );
      } else if (event.error === "no-speech") {
        setErrorMessage("No speech detected. Please tap the mic and speak clearly.");
      } else if (event.error === "audio-capture") {
        setErrorMessage(
          "No microphone signal detected. Check your Windows/browser microphone input."
        );
      } else {
        setErrorMessage(
          `Voice recognition unavailable (${event.error}). You can type your search.`
        );
      }
    };

    recognition.onend = () => {
      clearSilenceTimer();
      recognitionRef.current = null;
      if (cancelledRef.current) {
        setStatus("IDLE");
        return;
      }
      const finalText = (
        finalizedRef.current || latestCombinedRef.current
      ).trim();
      if (finalText) {
        onLiveRef.current(finalText);
        setStatus("COMPLETED");
        onFinalRef.current(finalText);
      } else {
        setStatus((prev) => (prev === "ERROR" ? "ERROR" : "IDLE"));
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setStatus("ERROR");
      setErrorMessage("Unable to start voice recognition. Please try again.");
    }
  }, [clearSilenceTimer, language, startBatchFallback, status, stopListening]);

  return {
    status,
    mode,
    errorMessage,
    clearError: () => setErrorMessage(""),
    startListening,
    stopListening,
    cancelListening,
  };
}
