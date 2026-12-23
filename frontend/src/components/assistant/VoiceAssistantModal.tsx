"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { useVoiceModal } from "@/contexts/VoiceModalContext";
import {
  useVoiceAssistant,
  type VoiceInteractionState,
} from "@/hooks/useVoiceAssistant";
import {
  aiAssistantService,
  type AiMessageDto,
} from "@/services/aiAssistantService";

function formatTimer(totalSeconds: number) {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (totalSeconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export function VoiceAssistantModal() {
  const { isOpen, closeVoiceModal } = useVoiceModal();
  const { language, languageMeta, t } = useLanguage();
  const voice = useVoiceAssistant(language);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessageDto[]>([]);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const msgIdRef = useRef(1);

  const stateLabels: Record<VoiceInteractionState, string> = {
    idle: t("voice.ready"),
    listening: t("voice.listening"),
    processing: t("voice.transcribing"),
    understanding: t("voice.understanding"),
    responding: t("voice.responding"),
    speaking: t("voice.speaking"),
    completed: t("voice.completed"),
    error: t("voice.error"),
  };

  const { cancelListening, stopAudio } = voice;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        cancelListening();
        stopAudio();
        closeVoiceModal();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, closeVoiceModal, cancelListening, stopAudio]);

  const handleAskAi = async (overrideText?: string) => {
    const question = (overrideText ?? voice.transcript).trim();
    if (!question) return;
    if (
      voice.voiceState === "understanding" ||
      voice.voiceState === "responding" ||
      voice.voiceState === "processing"
    ) {
      return;
    }

    voice.stopAudio();
    voice.setErrorMessage("");
    voice.setVoiceState("understanding");

    const userMsg: AiMessageDto = {
      id: `v-u-${msgIdRef.current++}`,
      role: "user",
      content: question,
      language,
      timestamp: new Date().toISOString(),
    };

    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    voice.setTranscript("");
    voice.clearRecordingPreview();

    try {
      voice.setVoiceState("responding");
      const res = await aiAssistantService.chat({
        message: question,
        language,
        conversationId: conversationId ?? undefined,
        history: historyPayload,
      });

      if (res.conversationId) {
        setConversationId(res.conversationId);
      }

      setMessages((prev) => [...prev, res.message]);

      if (autoSpeak) {
        await voice.speakText(
          res.message.content,
          res.detectedLanguage || language
        );
      } else {
        voice.setVoiceState("completed");
      }
    } catch {
      voice.setVoiceState("error");
      voice.setErrorMessage(
        "Unable to reach IndiaHelpDesk AI right now. Please try again."
      );
    }
  };

  const handleClear = () => {
    voice.cancelListening();
    voice.stopAudio();
    voice.setTranscript("");
    voice.setErrorMessage("");
    voice.setVoiceState("idle");
    setMessages([]);
    setConversationId(null);
  };

  const latestAssistant = [...messages]
    .reverse()
    .find((m) => m.role === "assistant");

  const isListening = voice.voiceState === "listening";
  const isTranscribing = voice.voiceState === "processing";
  const isBusy =
    voice.voiceState === "understanding" ||
    voice.voiceState === "responding" ||
    isTranscribing;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="voice-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            voice.cancelListening();
            voice.stopAudio();
            closeVoiceModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#292329]/55 p-4 backdrop-blur-md"
          role="presentation"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="voice-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#EADFE3] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADFE3] bg-[#F8F5F6] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#643143] text-white">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="voice-modal-title"
                    className="font-heading text-base font-bold text-[#292329]"
                  >
                    {t("voice.modalTitle")}
                  </h2>
                  <p className="text-[11px] text-[#766B71]">
                    {t("voice.speakIn", {
                      lang: languageMeta.nativeLabel,
                      label: languageMeta.label,
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <LanguageSelector compact align="right" />
                <button
                  type="button"
                  onClick={() => {
                    voice.cancelListening();
                    voice.stopAudio();
                    closeVoiceModal();
                  }}
                  aria-label="Close voice assistant"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#766B71] hover:bg-white hover:text-[#643143] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* Mic, Timer & Status Control */}
              <div className="flex flex-col items-center rounded-2xl border border-[#EADFE3] bg-[#F8F5F6]/70 px-4 py-5 text-center">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#EADFE3] bg-white px-3 py-1 text-xs font-medium text-[#643143]">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isListening
                        ? "animate-ping bg-red-600 motion-reduce:animate-none"
                        : isTranscribing
                        ? "animate-pulse bg-amber-500 motion-reduce:animate-none"
                        : voice.voiceState === "speaking"
                        ? "animate-pulse bg-emerald-600 motion-reduce:animate-none"
                        : "bg-[#643143]"
                    }`}
                  />
                  <span>{stateLabels[voice.voiceState]}</span>
                  {isListening && (
                    <span className="ml-1 font-mono text-xs font-semibold text-red-600">
                      {formatTimer(voice.recordingSeconds)}
                    </span>
                  )}
                </div>

                <div className="relative flex items-center justify-center gap-3">
                  {isListening && (
                    <span className="absolute h-20 w-20 animate-ping rounded-full bg-[#643143]/20 motion-reduce:animate-none" />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (isListening) {
                        voice.stopListening();
                      } else {
                        voice.startListening();
                      }
                    }}
                    disabled={isBusy}
                    aria-label={
                      isListening ? "Stop recording" : "Start recording"
                    }
                    className={`relative flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#643143] disabled:opacity-50 cursor-pointer ${
                      isListening ? "bg-red-600" : "bg-[#643143]"
                    }`}
                  >
                    {isTranscribing ? (
                      <Loader2 className="h-7 w-7 animate-spin" />
                    ) : isListening ? (
                      <MicOff className="h-7 w-7" />
                    ) : (
                      <Mic className="h-7 w-7" />
                    )}
                  </button>

                  {isListening && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={voice.cancelListening}
                    >
                      <X className="h-3.5 w-3.5" />
                      {t("voice.cancelRecording")}
                    </Button>
                  )}
                </div>

                <p className="mt-3 text-xs text-[#766B71]">
                  {isListening ? t("voice.tapStop") : t("voice.tapSpeak")}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#766B71]">
                  <ShieldCheck className="h-3 w-3 text-[#643143]" />
                  {t("voice.privacyNote")}
                </p>
              </div>

              {/* Recording Preview */}
              {voice.audioPreviewUrl && (
                <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#292329]">
                    <span>{t("voice.recordingPreview")}</span>
                    <button
                      type="button"
                      onClick={voice.clearRecordingPreview}
                      className="text-[11px] text-[#643143] hover:underline cursor-pointer"
                    >
                      {t("voice.cancelRecording")}
                    </button>
                  </div>
                  <audio
                    controls
                    src={voice.audioPreviewUrl}
                    className="h-9 w-full"
                  />
                </div>
              )}

              {voice.errorMessage && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
                >
                  <span>{voice.errorMessage}</span>
                  {voice.sttFallbackAvailable && voice.browserSpeechSupported && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => voice.startBrowserSpeechRecognition()}
                    >
                      <Mic className="h-3.5 w-3.5" />
                      Use Browser Speech Recognition
                    </Button>
                  )}
                </div>
              )}

              {/* Editable Transcription / Text Input */}
              <div className="space-y-2">
                <label
                  htmlFor="voice-transcript-input"
                  className="text-xs font-semibold text-[#292329]"
                >
                  {t("voice.yourQuestion", { lang: languageMeta.nativeLabel })}
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="voice-transcript-input"
                    type="text"
                    value={voice.transcript}
                    onChange={(e) => voice.setTranscript(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAskAi();
                      }
                    }}
                    placeholder={
                      isTranscribing
                        ? t("voice.transcribing")
                        : t("voice.inputPlaceholder", {
                            lang: languageMeta.nativeLabel,
                          })
                    }
                    className="h-11 flex-1 rounded-xl border border-[#EADFE3] bg-white px-3.5 text-sm text-[#292329] placeholder:text-[#766B71] focus:border-[#643143] focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="md"
                      disabled={!voice.transcript.trim() || isBusy}
                      onClick={() => handleAskAi()}
                    >
                      <Send className="h-4 w-4" />
                      {t("voice.askAi")}
                    </Button>
                    {(voice.transcript || messages.length > 0) && (
                      <Button
                        type="button"
                        variant="outline"
                        size="md"
                        onClick={handleClear}
                        aria-label="Clear conversation"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Latest AI Response & Audio Controls */}
              {latestAssistant && (
                <div className="rounded-2xl border border-[#EADFE3] bg-white p-4 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EADFE3] pb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#643143]">
                      <Volume2 className="h-4 w-4" />
                      {t("voice.aiResponse")}
                      {voice.isSynthesizingAudio && (
                        <span className="ml-1 inline-flex items-center gap-1 text-[11px] font-normal text-[#766B71]">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          {t("voice.generatingAudio")}
                        </span>
                      )}
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {voice.matchingVoices.length > 0 ? (
                        <select
                          aria-label="Select voice"
                          value={voice.selectedVoiceUri}
                          onChange={(e) =>
                            voice.setSelectedVoiceUri(e.target.value)
                          }
                          className="h-8 max-w-[160px] truncate rounded-lg border border-[#EADFE3] bg-[#F8F5F6] px-2 text-[11px] font-medium text-[#292329]"
                        >
                          {voice.matchingVoices.map((v) => (
                            <option key={v.voiceURI} value={v.voiceURI}>
                              {v.name} ({v.lang})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] text-amber-900">
                          No {languageMeta.label} ({languageMeta.bcp47}) voice installed
                        </span>
                      )}

                      <select
                        aria-label="Playback speed"
                        value={voice.playbackRate}
                        onChange={(e) =>
                          voice.setPlaybackRate(Number(e.target.value))
                        }
                        className="h-8 rounded-lg border border-[#EADFE3] bg-[#F8F5F6] px-2 text-[11px] font-medium text-[#292329]"
                      >
                        <option value={0.85}>0.85x</option>
                        <option value={1}>1.0x</option>
                        <option value={1.15}>1.15x</option>
                        <option value={1.3}>1.3x</option>
                      </select>

                      {voice.voiceState === "speaking" ? (
                        <>
                          {voice.isPaused ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={voice.resumeAudio}
                            >
                              <Play className="h-3.5 w-3.5" />
                              {t("voice.resume")}
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={voice.pauseAudio}
                            >
                              <Pause className="h-3.5 w-3.5" />
                              {t("voice.pause")}
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={voice.stopAudio}
                          >
                            <Square className="h-3.5 w-3.5" />
                            {t("voice.stop")}
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={voice.isSynthesizingAudio}
                            onClick={() =>
                              voice.speakText(
                                latestAssistant.content,
                                latestAssistant.language || language
                              )
                            }
                          >
                            <Play className="h-3.5 w-3.5" />
                            {t("voice.playResponse")}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={voice.isSynthesizingAudio}
                            onClick={voice.replayAudio}
                            aria-label="Replay response"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-[#292329]">
                    {latestAssistant.content}
                  </div>

                  {latestAssistant.sources &&
                    latestAssistant.sources.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-[#EADFE3] pt-3">
                        {latestAssistant.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#EADFE3] bg-[#F8F5F6] px-2.5 py-1 text-[11px] font-medium text-[#643143] hover:border-[#643143]"
                          >
                            {src.label}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EADFE3] bg-[#F8F5F6] px-5 py-3 text-xs text-[#766B71]">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(e) => setAutoSpeak(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#643143]"
                />
                {t("voice.autoSpeak")}
              </label>

              <Link
                href="/assistant"
                onClick={() => {
                  voice.cancelListening();
                  voice.stopAudio();
                  closeVoiceModal();
                }}
                className="font-semibold text-[#643143] hover:underline"
              >
                {t("voice.openWorkspace")}
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
