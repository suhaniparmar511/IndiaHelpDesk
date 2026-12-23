"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bot,
  Check,
  Copy,
  ExternalLink,
  Flag,
  MessageSquarePlus,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Button } from "@/components/common/Button";
import { Badge } from "@/components/common/Badge";
import { Card } from "@/components/common/Card";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { useToast } from "@/contexts/ToastContext";
import { useVoiceAssistant } from "@/hooks/useVoiceAssistant";
import {
  aiAssistantService,
  type AiMessageDto,
} from "@/services/aiAssistantService";

const DEFAULT_SUGGESTIONS = [
  "Find government schemes for students.",
  "How to apply for an income certificate?",
  "Government schemes for farmers.",
  "How to apply for a driving licence?",
  "Find scholarships in Gujarat.",
  "What documents are required for a caste certificate?",
];

export function AssistantWorkspaceClient() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const queryClient = useQueryClient();
  const { language, languageMeta, t } = useLanguage();
  const { isAuthenticated } = useUserAuth();
  const { showToast } = useToast();
  const voice = useVoiceAssistant(language);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessageDto[]>([]);
  const [input, setInput] = useState(initialQ);
  const [isSending, setIsSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const msgCounterRef = useRef(1);

  const conversationsQuery = useQuery({
    queryKey: ["user", "ai-conversations"],
    queryFn: () => aiAssistantService.listConversations(),
    enabled: isAuthenticated,
  });

  const savedConversations = conversationsQuery.data ?? [];

  const startNewConversation = () => {
    setActiveConvId(null);
    setMessages([]);
    setInput("");
  };

  const loadConversation = async (id: string) => {
    try {
      const conv = await aiAssistantService.getConversation(id);
      setActiveConvId(conv._id);
      setMessages(conv.messages || []);
    } catch {
      showToast("Unable to load saved conversation.", "error");
    }
  };

  const deleteSavedConversation = async (id: string) => {
    try {
      await aiAssistantService.deleteConversation(id);
      if (activeConvId === id) {
        startNewConversation();
      }
      queryClient.invalidateQueries({ queryKey: ["user", "ai-conversations"] });
      showToast("Conversation deleted.", "success");
    } catch {
      showToast("Unable to delete conversation.", "error");
    }
  };

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || isSending) return;

    const tempUserMsg: AiMessageDto = {
      id: `msg-u-${msgCounterRef.current++}`,
      role: "user",
      content: text,
      language,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, tempUserMsg];
    setMessages(nextMessages);
    if (!promptText) setInput("");
    setIsSending(true);

    try {
      const result = await aiAssistantService.chat({
        message: text,
        language,
        conversationId: activeConvId ?? undefined,
        history: messages.slice(-6).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      if (result.conversationId) {
        setActiveConvId(result.conversationId);
        if (isAuthenticated) {
          queryClient.invalidateQueries({ queryKey: ["user", "ai-conversations"] });
        }
      }

      setMessages((prev) => [...prev, result.message]);
    } catch {
      const errMsg: AiMessageDto = {
        id: `msg-a-${msgCounterRef.current++}`,
        role: "assistant",
        content:
          "Unable to reach the IndiaHelpDesk AI service right now. Please try again in a moment or browse Services and Schemes directly.",
        language,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
      showToast("AI request failed. Please retry.", "error");
    } finally {
      setIsSending(false);
    }
  };

  const handleCopy = async (msg: AiMessageDto) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1800);
      showToast("Response copied to clipboard.", "success");
    } catch {
      showToast("Unable to copy text.", "error");
    }
  };

  const handleRetryLast = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      handleSend(lastUser.content);
    }
  };

  const handleFeedback = async (
    type: "helpful" | "not_helpful" | "incorrect_info",
    msg: AiMessageDto
  ) => {
    try {
      const lastUser = [...messages].reverse().find((m) => m.role === "user");
      await aiAssistantService.submitFeedback({
        type,
        question: lastUser?.content || "",
        answerPreview: msg.content.slice(0, 400),
      });
      showToast("Thank you for your feedback.", "success");
    } catch {
      showToast("Unable to submit feedback right now.", "error");
    }
  };

  return (
    <>
      <Breadcrumbs items={[{ label: t("nav.assistant") }]} />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="space-y-4 lg:col-span-3">
          <Card className="p-4">
            <Button onClick={startNewConversation} className="w-full" size="sm">
              <MessageSquarePlus className="h-4 w-4" />
              {t("assistant.newConversation")}
            </Button>

            {isAuthenticated ? (
              <div className="mt-4 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
                  {t("assistant.conversations")}
                </p>
                {savedConversations.length === 0 ? (
                  <p className="text-xs text-[#766B71]">
                    Your saved conversations will appear here.
                  </p>
                ) : (
                  savedConversations.map((conv) => (
                    <div
                      key={conv._id}
                      className={`flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-xs ${
                        conv._id === activeConvId
                          ? "bg-[#F8F5F6] font-semibold text-[#643143]"
                          : "text-[#292329] hover:bg-[#F8F5F6]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => loadConversation(conv._id)}
                        className="flex-1 truncate text-left cursor-pointer"
                      >
                        {conv.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSavedConversation(conv._id)}
                        aria-label="Delete conversation"
                        className="rounded p-1 text-[#766B71] hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-[#766B71]">
                Guest mode active.{" "}
                <Link
                  href="/login?redirect=/assistant"
                  className="font-semibold text-[#643143] hover:underline"
                >
                  Sign in
                </Link>{" "}
                optionally to save and revisit your conversation history.
              </p>
            )}

            <div className="mt-5 border-t border-[#EADFE3] pt-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
                {t("assistant.responseLanguage")}
              </p>
              <LanguageSelector align="left" />
            </div>
          </Card>
        </aside>

        {/* Main Chat Workspace */}
        <div className="lg:col-span-9">
          <Card className="flex min-h-[600px] flex-col justify-between p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EADFE3] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#643143] text-white">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <h1 className="font-heading text-base font-bold text-[#292329]">
                    IndiaHelpDesk AI – Your Government Services Guide
                  </h1>
                  <p className="text-xs text-[#766B71]">
                    Grounded in MongoDB services, schemes & official portals
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {messages.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={startNewConversation}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear
                  </Button>
                )}
                <Badge variant="default">
                  <Sparkles className="h-3 w-3" />
                  EN · हि · गु · म
                </Badge>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-5">
              {messages.length === 0 ? (
                <div className="grid items-center gap-6 py-4 md:grid-cols-2">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-[#292329]">
                      Hello! I am IndiaHelpDesk AI.
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
                      I can help you discover government services, understand
                      schemes, check basic eligibility, find required documents
                      and reach official government websites.
                    </p>
                    <div className="mt-5 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#643143]">
                        {t("assistant.suggestedLabel")}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {DEFAULT_SUGGESTIONS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => handleSend(prompt)}
                            className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] px-3 py-2 text-left text-xs font-medium text-[#292329] hover:border-[#643143] hover:text-[#643143] cursor-pointer"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <IllustrationSlot
                    name="ai-assistant"
                    title={t("assistant.illustrationTitle")}
                    caption={t("assistant.illustrationCaption")}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          msg.role === "user"
                            ? "bg-[#643143] text-white"
                            : "border border-[#EADFE3] bg-[#F8F5F6] text-[#292329]"
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.content}</p>

                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-3 space-y-1.5 border-t border-[#EADFE3] pt-2.5">
                            <p className="text-[11px] font-semibold text-[#766B71]">
                              {t("assistant.sourcesLabel")}
                            </p>
                            {msg.sources.map((src) => (
                              <div
                                key={src.url}
                                className="flex flex-wrap items-center justify-between gap-2 text-xs"
                              >
                                <a
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-[#643143] hover:underline"
                                >
                                  {src.label}
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                                {src.verificationStatus && (
                                  <Badge
                                    variant={
                                      src.verificationStatus === "verified"
                                        ? "success"
                                        : "neutral"
                                    }
                                  >
                                    {src.verificationStatus.replace("_", " ")}
                                  </Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {((msg.relatedServiceSlugs &&
                          msg.relatedServiceSlugs.length > 0) ||
                          (msg.relatedSchemeSlugs &&
                            msg.relatedSchemeSlugs.length > 0)) && (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {(msg.relatedServiceSlugs ?? []).map((slug) => (
                              <Link
                                key={`svc-${slug}`}
                                href={`/services/${slug}`}
                                className="rounded-full border border-[#EADFE3] bg-white px-2.5 py-1 text-xs font-medium text-[#643143] hover:border-[#643143]"
                              >
                                {t("assistant.viewGuidePrefix")} {slug}
                              </Link>
                            ))}
                            {(msg.relatedSchemeSlugs ?? []).map((slug) => (
                              <Link
                                key={`sch-${slug}`}
                                href={`/schemes/${slug}`}
                                className="rounded-full border border-[#EADFE3] bg-white px-2.5 py-1 text-xs font-medium text-[#643143] hover:border-[#643143]"
                              >
                                Scheme: {slug}
                              </Link>
                            ))}
                          </div>
                        )}

                        {msg.role === "assistant" && (
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EADFE3]/70 pt-2 text-[11px] text-[#766B71]">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopy(msg)}
                                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-white cursor-pointer"
                              >
                                {copiedId === msg.id ? (
                                  <Check className="h-3 w-3 text-emerald-700" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                Copy
                              </button>
                              <button
                                type="button"
                                onClick={handleRetryLast}
                                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-white cursor-pointer"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Retry
                              </button>
                              {voice.voiceState === "speaking" &&
                              speakingMsgId === msg.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    voice.stopAudio();
                                    setSpeakingMsgId(null);
                                  }}
                                  className="inline-flex items-center gap-1 rounded bg-[#643143]/10 px-2 py-0.5 font-medium text-[#643143] hover:bg-[#643143]/20 cursor-pointer"
                                >
                                  <Square className="h-3 w-3" />
                                  {t("voice.stop")}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSpeakingMsgId(msg.id);
                                    voice.speakText(
                                      msg.content,
                                      msg.language || language
                                    );
                                  }}
                                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[#643143] hover:bg-white cursor-pointer"
                                >
                                  <Volume2 className="h-3 w-3" />
                                  {t("voice.listen")}
                                </button>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-label="Helpful"
                                onClick={() => handleFeedback("helpful", msg)}
                                className="rounded p-1 hover:bg-white cursor-pointer"
                              >
                                <ThumbsUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Not helpful"
                                onClick={() => handleFeedback("not_helpful", msg)}
                                className="rounded p-1 hover:bg-white cursor-pointer"
                              >
                                <ThumbsDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Report incorrect info"
                                onClick={() =>
                                  handleFeedback("incorrect_info", msg)
                                }
                                className="rounded p-1 hover:bg-white cursor-pointer"
                                title="Report incorrect information"
                              >
                                <Flag className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isSending && (
                    <div className="flex justify-start">
                      <div className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] px-4 py-3 text-xs text-[#766B71]">
                        Searching official records and preparing your answer...
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {voice.errorMessage && (
              <div
                role="alert"
                className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
              >
                {voice.errorMessage}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="mt-4 flex items-center gap-2 border-t border-[#EADFE3] pt-4"
            >
              <button
                type="button"
                onClick={() => {
                  if (voice.voiceState === "listening") {
                    voice.stopListening();
                  } else {
                    voice.startListening((finalText) => {
                      setInput(finalText);
                    });
                  }
                }}
                aria-label={
                  voice.voiceState === "listening"
                    ? "Stop voice input"
                    : `Speak in ${languageMeta.label}`
                }
                title={`Speak in ${languageMeta.nativeLabel}`}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  voice.voiceState === "listening"
                    ? "animate-pulse border-red-300 bg-red-600 text-white motion-reduce:animate-none"
                    : "border-[#EADFE3] bg-[#F8F5F6] text-[#643143] hover:border-[#643143]"
                }`}
              >
                {voice.voiceState === "listening" ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  voice.voiceState === "listening"
                    ? t("voice.listening")
                    : voice.voiceState === "processing"
                    ? t("voice.transcribing")
                    : `Ask anything in ${languageMeta.nativeLabel} (${languageMeta.label})...`
                }
                aria-label="Ask anything about government services and schemes..."
                className="h-11 flex-1 rounded-xl border border-[#EADFE3] bg-white px-4 text-sm text-[#292329] placeholder:text-[#766B71]"
              />
              <Button type="submit" size="md" disabled={isSending || !input.trim()}>
                <Send className="h-4 w-4" />
                {isSending ? t("assistant.sending") : t("assistant.send")}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
