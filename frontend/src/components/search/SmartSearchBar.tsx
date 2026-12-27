"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  Mic,
  MicOff,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLiveVoiceSearch } from "@/hooks/useLiveVoiceSearch";
import {
  aiAssistantService,
  type AiMatchedServiceDto,
  type AiNavigationDto,
} from "@/services/aiAssistantService";
import {
  publicContentService,
  type SearchSuggestionItem,
} from "@/services/publicContentService";

interface SmartSearchBarProps {
  initialQuery?: string;
  placeholder?: string;
  buttonLabel?: string;
  showButtonIcon?: boolean;
  size?: "md" | "lg";
  onNavigate?: () => void;
  autoFocus?: boolean;
}

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return <>{text}</>;
  }

  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={`${part}-${idx}`}
            className="rounded-xs bg-[#643143]/15 px-0.5 font-semibold text-[#643143]"
          >
            {part}
          </mark>
        ) : (
          <span key={`${part}-${idx}`}>{part}</span>
        )
      )}
    </>
  );
}

const TYPE_LABEL_KEYS: Record<SearchSuggestionItem["type"], string> = {
  service: "searchBar.typeService",
  scheme: "searchBar.typeScheme",
  category: "searchBar.typeCategory",
};

export function SmartSearchBar({
  initialQuery = "",
  placeholder,
  buttonLabel,
  showButtonIcon = false,
  size = "lg",
  onNavigate,
  autoFocus = false,
}: SmartSearchBarProps) {
  const router = useRouter();
  const { language, t } = useLanguage();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestionItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [navInfo, setNavInfo] = useState<AiNavigationDto | null>(null);
  const [matchedChoices, setMatchedChoices] = useState<AiMatchedServiceDto[]>([]);
  const [isMatchingService, setIsMatchingService] = useState(false);
  const navTimerRef = useRef<number | null>(null);

  const navigateTo = useCallback(
    (url: string) => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
      setIsOpen(false);
      setActiveIndex(-1);
      onNavigate?.();
      router.push(url);
    },
    [onNavigate, router]
  );

  const resolveVoiceIntent = useCallback(
    async (finalText: string) => {
      const trimmed = finalText.trim();
      if (!trimmed) return;

      setIsOpen(true);
      setIsMatchingService(true);
      setNavInfo(null);
      setMatchedChoices([]);

      try {
        const res = await aiAssistantService.chat({
          message: trimmed,
          language,
        });

        const nav = res.navigation;
        const isSafeRoute =
          nav?.shouldNavigate &&
          typeof nav.url === "string" &&
          (nav.url.startsWith("/services/") || nav.url.startsWith("/schemes/"));

        if (isSafeRoute && nav.url) {
          setNavInfo(nav);
          const targetUrl = nav.url;
          navTimerRef.current = window.setTimeout(() => {
            navigateTo(targetUrl);
          }, 850);
        } else if (res.suggestions && res.suggestions.length > 0) {
          setMatchedChoices(res.suggestions);
        }
      } catch {
        // Keep standard search suggestions open on AI match error
      } finally {
        setIsMatchingService(false);
      }
    },
    [language, navigateTo]
  );

  const voice = useLiveVoiceSearch({
    language,
    onLiveTranscript: (text) => {
      setQuery(text);
      setNavInfo(null);
      setMatchedChoices([]);
      setIsOpen(true);
    },
    onFinalTranscript: (finalText) => {
      resolveVoiceIntent(finalText);
    },
  });

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch popular or dynamic debounced suggestions
  useEffect(() => {
    if (!isOpen) return;

    const trimmed = query.trim();
    if (trimmed.length === 1) {
      return;
    }

    let cancelled = false;
    const delay = trimmed.length === 0 ? 0 : 300;

    const timer = window.setTimeout(async () => {
      if (!cancelled) {
        setIsLoading(true);
      }
      try {
        const results = await publicContentService.getSearchSuggestions({
          q: trimmed || undefined,
          lang: language,
          limit: 8,
        });
        if (!cancelled) {
          setSuggestions(results);
          setActiveIndex(-1);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, delay);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, language, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (voice.status === "LISTENING") {
      voice.stopListening();
      return;
    }
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      navigateTo(suggestions[activeIndex].url);
      return;
    }
    const trimmed = query.trim();
    navigateTo(
      trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search"
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === "ArrowDown") {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (suggestions.length > 0) {
        setActiveIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (suggestions.length > 0) {
        setActiveIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
      }
    }
  };

  const trimmedQuery = query.trim();
  const isPopularMode = trimmedQuery.length === 0;
  const onlyRelatedMatches =
    !isPopularMode &&
    suggestions.length > 0 &&
    suggestions.every((s) => s.matchType === "related");
  const inputHeight = size === "lg" ? "h-12" : "h-10";
  const effectivePlaceholder = placeholder || t("hero.searchPlaceholder");
  const effectiveButtonLabel = buttonLabel || t("hero.searchButton");

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
            }
            aria-label={effectivePlaceholder}
            autoFocus={autoFocus}
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setNavInfo(null);
              setMatchedChoices([]);
              if (!isOpen) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              voice.status === "LISTENING"
                ? t("voice.listening")
                : effectivePlaceholder
            }
            className={`${inputHeight} w-full rounded-xl border bg-white pl-11 ${
              voice.status === "LISTENING"
                ? "border-red-400 pr-24 sm:pr-36"
                : "border-[#EADFE3] pr-20"
            } text-sm text-[#292329] placeholder:text-[#766B71] shadow-xs transition-colors focus:border-[#643143] focus:outline-none`}
          />

          <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {voice.status === "LISTENING" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-red-600 motion-reduce:animate-none" />
                <span className="hidden sm:inline">{t("voice.listening")}</span>
              </span>
            )}

            {query.length > 0 && voice.status !== "LISTENING" && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setNavInfo(null);
                  setMatchedChoices([]);
                  setActiveIndex(-1);
                  setIsOpen(true);
                  inputRef.current?.focus();
                }}
                aria-label={t("searchBar.clearSearch")}
                className="rounded-md p-1.5 text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                voice.clearError();
                if (voice.status === "LISTENING") {
                  voice.stopListening();
                } else {
                  voice.startListening();
                }
              }}
              disabled={
                voice.status === "REQUESTING_PERMISSION" ||
                voice.status === "TRANSCRIBING"
              }
              title={
                voice.status === "LISTENING"
                  ? "Stop voice search"
                  : "Search by voice"
              }
              aria-label={
                voice.status === "LISTENING"
                  ? "Stop voice search"
                  : "Search by voice"
              }
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
                voice.status === "LISTENING"
                  ? "bg-red-50 text-red-600 ring-1 ring-red-200"
                  : "text-[#643143] hover:bg-[#F8F5F6]"
              }`}
            >
              {voice.status === "REQUESTING_PERMISSION" ||
              voice.status === "TRANSCRIBING" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : voice.status === "LISTENING" ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          size={size}
          className={size === "lg" ? "rounded-xl sm:px-7" : "rounded-xl"}
        >
          {effectiveButtonLabel}
          {showButtonIcon && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>

      {voice.status === "ERROR" && voice.errorMessage && (
        <div
          role="alert"
          className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900"
        >
          <span>{voice.errorMessage}</span>
          <button
            type="button"
            onClick={() => {
              voice.clearError();
              voice.startListening();
            }}
            className="shrink-0 font-semibold text-[#643143] hover:underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-[min(380px,55dvh)] overflow-y-auto rounded-2xl border border-[#EADFE3] bg-white p-2 shadow-xl"
        >
          {navInfo?.shouldNavigate && navInfo.url && (
            <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-[#643143]/25 bg-[#F8F5F6] px-3 py-2">
              <span className="text-xs font-semibold text-[#643143]">
                {t("voice.openingService", { title: navInfo.title || "" })}
              </span>
              <button
                type="button"
                onClick={() => navigateTo(navInfo.url!)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#643143] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#643546] cursor-pointer"
              >
                {t("voice.openGuideNow")}
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}

          {matchedChoices.length > 0 && !navInfo?.shouldNavigate && (
            <div className="mb-2 border-b border-[#EADFE3] pb-2">
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#643143]">
                {t("voice.suggestedServices")}
              </p>
              <div className="flex flex-wrap gap-1.5 px-3 py-1">
                {matchedChoices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => navigateTo(choice.url)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#EADFE3] bg-[#F8F5F6] px-2.5 py-1 text-xs font-medium text-[#292329] hover:border-[#643143] hover:text-[#643143] cursor-pointer"
                  >
                    <span>{choice.title}</span>
                    <ArrowRight className="h-3 w-3 text-[#643143]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
            <span className="inline-flex items-center gap-1.5">
              {isPopularMode ? (
                <>
                  <Sparkles className="h-3 w-3 text-[#643143]" />
                  {t("searchBar.popularSearches")}
                </>
              ) : onlyRelatedMatches ? (
                t("searchBar.relatedServices")
              ) : (
                t("searchBar.suggestedServices")
              )}
            </span>
            {(isLoading || isMatchingService) && (
              <span className="inline-flex items-center gap-1 text-[#643143]">
                <Loader2 className="h-3 w-3 animate-spin" />
                {t("searchBar.searching")}
              </span>
            )}
          </div>

          {trimmedQuery.length === 1 ? (
            <div className="px-3 py-5 text-center text-xs text-[#766B71]">
              {t("searchBar.minChars")}
            </div>
          ) : !isLoading && suggestions.length === 0 ? (
            <div className="px-3 py-6 text-center">
              <p className="text-sm font-medium text-[#292329]">
                {t("searchBar.noResultsTitle")}
              </p>
              <p className="mt-1 text-xs text-[#766B71]">
                {t("searchBar.noResultsHint")}
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {suggestions.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <li
                    key={`${item.type}-${item.id}`}
                    id={`${listboxId}-option-${index}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => navigateTo(item.url)}
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#F8F5F6] ring-1 ring-[#643143]/25"
                          : "hover:bg-[#F8F5F6]"
                      }`}
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F8F5F6] text-[#643143]">
                        <Search className="h-3.5 w-3.5" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#292329]">
                            <HighlightedText
                              text={item.title}
                              query={trimmedQuery}
                            />
                          </span>
                          <span className="rounded-full bg-[#643143]/10 px-2 py-0.5 text-[10px] font-semibold text-[#643143]">
                            {t(TYPE_LABEL_KEYS[item.type])}
                          </span>
                          {item.category && item.type !== "category" && (
                            <span className="rounded-full border border-[#EADFE3] bg-white px-2 py-0.5 text-[10px] font-medium text-[#766B71]">
                              {item.category}
                            </span>
                          )}
                        </div>

                        {item.description && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#766B71]">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
