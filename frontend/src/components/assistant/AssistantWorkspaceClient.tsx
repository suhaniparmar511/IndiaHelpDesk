"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Flag,
  Landmark,
  Menu,
  MessageSquarePlus,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Button } from "@/components/common/Button";
import { Badge } from "@/components/common/Badge";
import { Card } from "@/components/common/Card";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { useToast } from "@/contexts/ToastContext";
import { useLiveVoiceSearch } from "@/hooks/useLiveVoiceSearch";
import { getLanguageMeta } from "@/constants/languages";
import {
  aiAssistantService,
  type AiMessageDto,
} from "@/services/aiAssistantService";
import {
  publicContentService,
  type SearchSuggestionItem,
} from "@/services/publicContentService";
import { getSmartCorrection } from "@/lib/smartAutocorrect";

const DEFAULT_SUGGESTIONS = [
  "I want to apply for an Aadhaar card",
  "How can I download my PAN card?",
  "Which government schemes are available for farmers?",
  "How do I apply for an income certificate?",
  "How can I apply for a driving licence?",
  "I want to check scholarship eligibility",
];

function formatSlugLabel(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatSourceStatus(status?: string): {
  label: string;
  variant: "success" | "neutral";
} {
  const s = (status || "").toLowerCase();
  if (s === "verified") {
    return { label: "Verified", variant: "success" };
  }
  if (s === "needs_review") {
    return { label: "Needs review", variant: "neutral" };
  }
  if (s === "pending" || s === "pending_verification" || s === "unverified") {
    return { label: "Pending verification", variant: "neutral" };
  }
  return { label: "Retrieved", variant: "neutral" };
}

export function AssistantWorkspaceClient() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const queryClient = useQueryClient();
  const { language, languageMeta, t } = useLanguage();
  const { isAuthenticated } = useUserAuth();
  const { showToast } = useToast();

  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessageDto[]>([]);
  const [input, setInput] = useState(initialQ);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<SearchSuggestionItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const suggestionCacheRef = useRef<Map<string, SearchSuggestionItem[]>>(
    new Map()
  );
  const inputContainerRef = useRef<HTMLDivElement | null>(null);
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);
  const msgCounterRef = useRef(1);

  const firstUserQuestion =
    messages.find((m) => m.role === "user")?.content.trim() || "";
  const conversationTitle = firstUserQuestion || "New Conversation";

  const scrollMessagesToBottom = (behavior: ScrollBehavior = "smooth") => {
    const el = messagesScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    isNearBottomRef.current = true;
    setShowJumpToLatest(false);
  };

  const handleMessagesScroll = () => {
    const el = messagesScrollRef.current;
    if (!el) return;
    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 120;
    isNearBottomRef.current = nearBottom;
    setShowJumpToLatest(!nearBottom && messages.length > 0);
  };

  // Auto-scroll when new messages arrive ONLY if user is near bottom
  useEffect(() => {
    if (messages.length === 0) {
      return;
    }
    if (isNearBottomRef.current) {
      const el = messagesScrollRef.current;
      if (el) {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      }
    }
  }, [messages.length, isSending]);

  const autocorrect = useMemo(() => getSmartCorrection(input), [input]);

  // Debounced live suggestions from existing MongoDB search endpoint (zero LLM calls)
  useEffect(() => {
    const trimmed = input.trim();
    if (trimmed.length < 2 || isSending) {
      return;
    }

    const queryForSearch = autocorrect.hasCorrection
      ? autocorrect.corrected.trim()
      : trimmed;
    const cacheKey = `${language}:${queryForSearch.toLowerCase()}`;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const cached = suggestionCacheRef.current.get(cacheKey);
      if (cached) {
        if (!cancelled) {
          setSuggestions(cached);
          setHighlightedIdx(-1);
        }
        return;
      }

      try {
        const items = await publicContentService.getSearchSuggestions({
          q: queryForSearch,
          lang: language,
        });
        if (cancelled) return;
        const top = (items || []).slice(0, 6);
        suggestionCacheRef.current.set(cacheKey, top);
        setSuggestions(top);
        setHighlightedIdx(-1);
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [input, autocorrect.hasCorrection, autocorrect.corrected, language, isSending]);

  const visibleSuggestions =
    input.trim().length >= 2 && !isSending ? suggestions : [];

  // Close suggestions dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        inputContainerRef.current &&
        !inputContainerRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const voice = useLiveVoiceSearch({
    language,
    onLiveTranscript: (text) => setInput(text),
    onFinalTranscript: (text) => setInput(text),
  });

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  };

  const speakAnswer = (msgId: string, text: string, msgLang?: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/\*\*/g, "").replace(/#+\s*/g, "").trim();
    if (!clean) return;
    const meta = getLanguageMeta(msgLang || language);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = meta.bcp47;
    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase() === meta.bcp47.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(`${meta.code}-`));
    if (match) utterance.voice = match;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const conversationsQuery = useQuery({
    queryKey: ["user", "ai-conversations"],
    queryFn: () => aiAssistantService.listConversations(),
    enabled: isAuthenticated,
  });

  const savedConversations = conversationsQuery.data ?? [];

  const startNewConversation = () => {
    stopSpeaking();
    setActiveConvId(null);
    setMessages([]);
    setInput("");
    setShowJumpToLatest(false);
    isNearBottomRef.current = true;
    if (messagesScrollRef.current) {
      messagesScrollRef.current.scrollTop = 0;
    }
    setMobileSidebarOpen(false);
  };

  const loadConversation = async (id: string) => {
    try {
      const conv = await aiAssistantService.getConversation(id);
      setActiveConvId(conv._id);
      setMessages(conv.messages || []);
      setMobileSidebarOpen(false);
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

    // Abort any active voice session so late onresult/onend callbacks never refill the cleared box
    voice.cancelListening();
    setShowSuggestions(false);
    setSuggestions([]);
    setHighlightedIdx(-1);
    setInput("");

    const tempUserMsg: AiMessageDto = {
      id: `msg-u-${msgCounterRef.current++}`,
      role: "user",
      content: text,
      language,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, tempUserMsg];
    setMessages(nextMessages);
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
          queryClient.invalidateQueries({
            queryKey: ["user", "ai-conversations"],
          });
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

  const sourcesHeading = (() => {
    const val = t("assistant.sourcesLabel");
    return val === "assistant.sourcesLabel" ? "Sources & References" : val;
  })();

  const renderSidebarContent = () => (
    <Card className="flex flex-col gap-5 rounded-2xl border border-[#EADFE3] bg-white p-4 shadow-xs">
      <Button
        onClick={startNewConversation}
        className="w-full bg-[#643143] text-white hover:bg-[#643546] active:bg-[#522837]"
        size="sm"
      >
        <MessageSquarePlus className="h-4 w-4" />
        {t("assistant.newConversation")}
      </Button>

      {isAuthenticated ? (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
            {t("assistant.conversations")}
          </p>
          {savedConversations.length === 0 ? (
            <p className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3 text-xs text-[#766B71]">
              Your saved conversations will appear here.
            </p>
          ) : (
            <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
              {savedConversations.map((conv) => (
                <div
                  key={conv._id}
                  className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-xs transition-colors ${
                    conv._id === activeConvId
                      ? "border-[#643143]/40 bg-[#F8F5F6] font-semibold text-[#643143]"
                      : "border-transparent text-[#292329] hover:border-[#EADFE3] hover:bg-[#F8F5F6]/70"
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
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3.5 text-xs leading-relaxed text-[#766B71]">
          <p className="font-semibold text-[#292329]">Guest Mode</p>
          <p className="mt-1">
            <Link
              href="/login?redirect=/assistant"
              className="font-semibold text-[#643143] hover:underline"
            >
              Sign in
            </Link>{" "}
            optionally to save and revisit your conversation history.
          </p>
        </div>
      )}

      <div className="border-t border-[#EADFE3] pt-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
          {t("assistant.responseLanguage")}
        </p>
        <LanguageSelector align="left" />
      </div>
    </Card>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <Breadcrumbs items={[{ label: t("nav.assistant") }]} />
        <button
          type="button"
          onClick={() => setMobileSidebarOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EADFE3] bg-white px-3 py-1.5 text-xs font-semibold text-[#292329] lg:hidden cursor-pointer"
        >
          {mobileSidebarOpen ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <Menu className="h-3.5 w-3.5" />
          )}
          {t("assistant.newConversation")}
        </button>
      </div>

      {mobileSidebarOpen && (
        <div className="max-h-60 shrink-0 overflow-y-auto lg:hidden">
          {renderSidebarContent()}
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-12">
        {/* Stationary Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:flex lg:flex-col lg:sticky lg:top-20">
          {renderSidebarContent()}
        </aside>

        {/* Main Chat Workspace – ChatGPT-style 3-part flex column */}
        <div className="flex min-h-0 flex-col lg:col-span-9">
          <Card className="relative flex h-[calc(100dvh-9rem)] min-h-[520px] max-h-[780px] flex-col overflow-hidden rounded-2xl border border-[#EADFE3] bg-white shadow-xs">
            {/* 1. Fixed Top Chat Header */}
            <div className="sticky top-0 z-20 flex shrink-0 items-center justify-between gap-3 border-b border-[#EADFE3] bg-white px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#643143] text-white shadow-xs">
                  <Landmark className="h-4.5 w-4.5" strokeWidth={1.8} />
                </span>
                <div className="min-w-0">
                  <h1
                    title={conversationTitle}
                    className="truncate font-heading text-sm font-bold text-[#292329] sm:text-base"
                  >
                    {conversationTitle}
                  </h1>
                  <p className="truncate text-[11px] text-[#766B71]">
                    {t("assistant.headerTitle")} · Your Government Services Guide
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {messages.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={startNewConversation}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Clear</span>
                  </Button>
                )}
                <Badge variant="burgundy">
                  <Sparkles className="h-3 w-3" />
                  EN · हि · गु · म
                </Badge>
              </div>
            </div>

            {/* 2. Independently Scrollable Chat Messages Area */}
            <div
              ref={messagesScrollRef}
              onScroll={handleMessagesScroll}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-smooth px-5 py-6 pb-8"
            >
              {messages.length === 0 ? (
                <div className="mx-auto max-w-2xl py-6 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] text-[#643143]">
                    <Landmark className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 font-heading text-2xl font-bold text-[#292329]">
                    {t("assistant.emptyTitle")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#766B71]">
                    {t("assistant.emptyCaption")}
                  </p>

                  <div className="mt-6 text-left">
                    <p className="mb-2.5 text-center text-xs font-semibold uppercase tracking-wider text-[#643143]">
                      {t("assistant.suggestedLabel")}
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {DEFAULT_SUGGESTIONS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => handleSend(prompt)}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/60 px-4 py-3 text-left text-xs font-medium text-[#292329] transition-colors hover:border-[#643143] hover:bg-[#F8F5F6] hover:text-[#643143] cursor-pointer"
                        >
                          <span>{prompt}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[92%] min-w-0 break-words rounded-2xl px-4 py-3.5 text-sm leading-relaxed sm:max-w-[82%] ${
                          msg.role === "user"
                            ? "bg-[#643143] text-white shadow-xs"
                            : "border border-[#EADFE3] bg-[#F8F5F6]/65 text-[#292329]"
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.content}</p>

                        {/* Service & Scheme Navigation Cards */}
                        {((msg.relatedServiceSlugs &&
                          msg.relatedServiceSlugs.length > 0) ||
                          (msg.relatedSchemeSlugs &&
                            msg.relatedSchemeSlugs.length > 0)) && (
                          <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            {(msg.relatedServiceSlugs ?? []).map((slug) => (
                              <Link
                                key={`svc-${slug}`}
                                href={`/services/${slug}`}
                                className="group flex items-center justify-between gap-2 rounded-xl border border-[#EADFE3] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#643143] transition-all hover:border-[#643143] hover:shadow-xs"
                              >
                                <span className="truncate">
                                  {t("assistant.viewGuidePrefix")}{" "}
                                  {formatSlugLabel(slug)}
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </Link>
                            ))}
                            {(msg.relatedSchemeSlugs ?? []).map((slug) => (
                              <Link
                                key={`sch-${slug}`}
                                href={`/schemes/${slug}`}
                                className="group flex items-center justify-between gap-2 rounded-xl border border-[#EADFE3] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#643143] transition-all hover:border-[#643143] hover:shadow-xs"
                              >
                                <span className="truncate">
                                  {formatSlugLabel(slug)}
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </Link>
                            ))}
                          </div>
                        )}

                        {/* Sources & References */}
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-4 space-y-2 border-t border-[#EADFE3] pt-3">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#643143]" />
                              {sourcesHeading}
                            </p>
                            <div className="space-y-1.5">
                              {msg.sources.map((src) => {
                                const badge = formatSourceStatus(
                                  src.verificationStatus
                                );
                                return (
                                  <div
                                    key={src.url}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-xs"
                                  >
                                    <a
                                      href={src.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex min-w-0 items-center gap-1 font-medium text-[#643143] hover:underline"
                                    >
                                      <span className="truncate">{src.label}</span>
                                      <ExternalLink className="h-3 w-3 shrink-0" />
                                    </a>
                                    <Badge variant={badge.variant}>
                                      {badge.label}
                                    </Badge>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Actions Bar */}
                        {msg.role === "assistant" && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EADFE3]/70 pt-2.5 text-[11px] text-[#766B71]">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopy(msg)}
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-white cursor-pointer"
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
                                className="inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-white cursor-pointer"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Retry
                              </button>
                              {speakingMsgId === msg.id ? (
                                <button
                                  type="button"
                                  onClick={stopSpeaking}
                                  className="inline-flex items-center gap-1 rounded-md bg-[#643143]/10 px-2 py-1 font-medium text-[#643143] hover:bg-[#643143]/20 cursor-pointer"
                                >
                                  <Square className="h-3 w-3" />
                                  {t("voice.stop")}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    speakAnswer(
                                      msg.id,
                                      msg.content,
                                      msg.language || language
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[#643143] hover:bg-white cursor-pointer"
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
                      <div className="rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] px-4 py-3 text-xs font-medium text-[#766B71]">
                        Searching official records and preparing your answer...
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {voice.status === "ERROR" && voice.errorMessage && (
              <div
                role="alert"
                className="mx-5 mb-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
              >
                {voice.errorMessage}
              </div>
            )}

            {/* 3. Fixed Bottom Message Composer with Autocorrect & Live Suggestions */}
            <div
              ref={inputContainerRef}
              className="sticky bottom-0 z-20 shrink-0 border-t border-[#EADFE3] bg-white px-4 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-5"
            >
              {showJumpToLatest && (
                <button
                  type="button"
                  onClick={() => scrollMessagesToBottom("smooth")}
                  className="absolute -top-11 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#EADFE3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#643143] shadow-md transition-colors hover:bg-[#F8F5F6] cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  Jump to latest
                </button>
              )}
              {showSuggestions &&
                (autocorrect.hasCorrection || visibleSuggestions.length > 0) && (
                  <div
                    role="listbox"
                    aria-label="Suggestions"
                    className="absolute bottom-full left-4 right-4 z-20 mb-2 overflow-hidden rounded-2xl border border-[#EADFE3] bg-white shadow-lg sm:left-5 sm:right-5"
                  >
                    {autocorrect.hasCorrection && (
                      <button
                        type="button"
                        onClick={() => {
                          setInput(autocorrect.corrected);
                          setHighlightedIdx(-1);
                        }}
                        className="flex w-full items-center justify-between gap-2 border-b border-[#EADFE3] bg-[#F8F5F6] px-4 py-2.5 text-left text-xs transition-colors hover:bg-[#EADFE3]/50 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 text-[#292329]">
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                          <span>
                            Did you mean:{" "}
                            <strong className="text-[#643143]">
                              {autocorrect.corrected}
                            </strong>
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#643143] border border-[#EADFE3]">
                          Apply
                        </span>
                      </button>
                    )}

                    {visibleSuggestions.length > 0 && (
                      <div className="max-h-60 overflow-y-auto py-1">
                        <p className="px-4 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#766B71]">
                          Suggestions
                        </p>
                        {visibleSuggestions.map((item, idx) => {
                          const isActive = idx === highlightedIdx;
                          return (
                            <button
                              key={`${item.type}-${item.id}`}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setHighlightedIdx(idx)}
                              onClick={() => {
                                const chosen = item.title;
                                setShowSuggestions(false);
                                setSuggestions([]);
                                setHighlightedIdx(-1);
                                handleSend(chosen);
                              }}
                              className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-xs transition-colors cursor-pointer ${
                                isActive
                                  ? "bg-[#F8F5F6] text-[#643143]"
                                  : "text-[#292329] hover:bg-[#F8F5F6]/70"
                              }`}
                            >
                              <span className="truncate font-medium">
                                {item.title}
                              </span>
                              <Badge variant="neutral">{item.type}</Badge>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-end gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (voice.status === "LISTENING") {
                      voice.stopListening();
                    } else {
                      voice.startListening();
                    }
                  }}
                  aria-label={
                    voice.status === "LISTENING"
                      ? "Stop voice input"
                      : `Speak in ${languageMeta.label}`
                  }
                  title={`Speak in ${languageMeta.nativeLabel}`}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                    voice.status === "LISTENING"
                      ? "animate-pulse border-red-300 bg-red-600 text-white motion-reduce:animate-none"
                      : "border-[#EADFE3] bg-white text-[#643143] hover:border-[#643143]"
                  }`}
                >
                  {voice.status === "LISTENING" ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </button>
                <textarea
                  rows={1}
                  value={input}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setInput(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onKeyDown={(e) => {
                    if (showSuggestions && visibleSuggestions.length > 0) {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setHighlightedIdx((prev) =>
                          prev < visibleSuggestions.length - 1 ? prev + 1 : 0
                        );
                        return;
                      }
                      if (e.key === "ArrowUp") {
                        e.preventDefault();
                        setHighlightedIdx((prev) =>
                          prev > 0 ? prev - 1 : visibleSuggestions.length - 1
                        );
                        return;
                      }
                      if (e.key === "Escape") {
                        e.preventDefault();
                        setShowSuggestions(false);
                        setHighlightedIdx(-1);
                        return;
                      }
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        highlightedIdx >= 0 &&
                        visibleSuggestions[highlightedIdx]
                      ) {
                        e.preventDefault();
                        const chosen = visibleSuggestions[highlightedIdx].title;
                        setShowSuggestions(false);
                        setSuggestions([]);
                        setHighlightedIdx(-1);
                        handleSend(chosen);
                        return;
                      }
                    }

                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={
                    voice.status === "LISTENING"
                      ? t("voice.listening")
                      : voice.status === "TRANSCRIBING"
                        ? t("voice.transcribing")
                        : "Ask about government services, schemes or eligibility..."
                  }
                  aria-label="Ask about government services, schemes or eligibility..."
                  className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-[#EADFE3] bg-white px-4 py-2.5 text-sm text-[#292329] placeholder:text-[#766B71] focus:border-[#643143] focus:outline-none"
                />
                <Button
                  type="submit"
                  size="md"
                  disabled={isSending || !input.trim()}
                  className="h-11 bg-[#643143] text-white hover:bg-[#643546] active:bg-[#522837]"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {isSending ? t("assistant.sending") : t("assistant.send")}
                  </span>
                </Button>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
