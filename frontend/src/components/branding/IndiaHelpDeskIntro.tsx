"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BRAND_NAME, BRAND_SLOGAN } from "@/constants/brand";

const SESSION_KEY = "ihd_intro_played_v7";
const TOTAL_DURATION_MS = 10800;
const FADE_OUT_MS = 650;
const LETTERS_START_MS = 4050;
const LETTER_STAGGER_MS = 160;

const WORD_PART_1 = "IndiaHelp".split("");
const WORD_PART_2 = "Desk".split("");

export function IndiaHelpDeskIntro() {
  const [visible, setVisible] = useState(true);
  const [closing, setClosing] = useState(false);
  const finishTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }

    setClosing(true);

    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
    }
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      document.documentElement.classList.add("ihd-intro-done");
      setVisible(false);
      setClosing(false);
    }, FADE_OUT_MS);
  }, []);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_DISABLE_INTRO === "true") {
      document.documentElement.classList.add("ihd-intro-done");
      return;
    }

    const forceReplay =
      new URLSearchParams(window.location.search).get("intro") === "1";

    if (forceReplay) {
      document.documentElement.classList.remove("ihd-intro-done");
    }

    let alreadyPlayed = false;
    try {
      alreadyPlayed = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadyPlayed = false;
    }

    if (alreadyPlayed && !forceReplay) {
      document.documentElement.classList.add("ihd-intro-done");
      return;
    }

    const prefersReducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const holdMs = prefersReducedMotion ? 900 : TOTAL_DURATION_MS;

    finishTimerRef.current = window.setTimeout(() => {
      dismiss();
    }, holdMs);

    return () => {
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    };
  }, [dismiss]);

  if (!visible) return null;

  return (
    <div
      role="presentation"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100dvh",
        zIndex: 10000,
      }}
      className={`ihd-intro-overlay flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#35121F] via-[#260D16] to-[#1A080F] transition-opacity duration-650 ${
        closing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Scene 1: Soft out-of-focus ambient burgundy/pink lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(241,140,181,0.22),transparent_58%)]"
      />

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute right-5 top-5 z-20 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/90 transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
      >
        Skip Intro
      </button>

      {/* Scene 2: Pink-white luminous horizontal speed streak */}
      <div
        aria-hidden="true"
        className="ihd-v7-streak pointer-events-none absolute left-0 top-1/2 h-[3px] w-full -translate-y-1/2 bg-gradient-to-r from-transparent via-[#F18CB5] to-transparent shadow-[0_0_28px_rgba(241,140,181,0.95)]"
      />

      {/* Centered Brand Lockup */}
      <div className="relative z-10 flex flex-col items-center gap-5 px-6 sm:flex-row sm:items-center sm:gap-6">
        {/* Scene 3, 4 & 5: SVG builds -> burgundy box completes -> slides left */}
        <div className="ihd-v7-icon-slide relative flex h-20 w-20 shrink-0 items-center justify-center sm:h-24 sm:w-24">
          <div
            aria-hidden="true"
            className="ihd-v7-box absolute inset-0 rounded-2xl bg-[#643143]"
          />

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="relative z-10 h-11 w-11 sm:h-14 sm:w-14"
            aria-hidden="true"
          >
            <polygon
              className="ihd-v7-path ihd-v7-roof"
              pathLength="100"
              points="12 2 20 7 4 7"
            />
            <path
              className="ihd-v7-path ihd-v7-base"
              pathLength="100"
              d="M3 22h18"
            />
            <path
              className="ihd-v7-path ihd-v7-p1"
              pathLength="100"
              d="M6 18v-7"
            />
            <path
              className="ihd-v7-path ihd-v7-p2"
              pathLength="100"
              d="M10 18v-7"
            />
            <path
              className="ihd-v7-path ihd-v7-p3"
              pathLength="100"
              d="M14 18v-7"
            />
            <path
              className="ihd-v7-path ihd-v7-p4"
              pathLength="100"
              d="M18 18v-7"
            />
          </svg>
        </div>

        {/* Scene 6, 7, 8 & 9: Letter-by-letter right-to-left reveal + italic slogan + shine sweep */}
        <div className="relative overflow-hidden py-1 text-center sm:text-left">
          <div
            aria-hidden="true"
            className="font-heading text-3xl font-extrabold tracking-tight sm:text-5xl"
          >
            {WORD_PART_1.map((char, idx) => (
              <span
                key={`p1-${idx}`}
                className="ihd-v7-letter text-white"
                style={{
                  animationDelay: `${LETTERS_START_MS + idx * LETTER_STAGGER_MS}ms`,
                }}
              >
                {char}
              </span>
            ))}
            {WORD_PART_2.map((char, idx) => (
              <span
                key={`p2-${idx}`}
                className="ihd-v7-letter text-[#F18CB5]"
                style={{
                  animationDelay: `${
                    LETTERS_START_MS +
                    (WORD_PART_1.length + idx) * LETTER_STAGGER_MS
                  }ms`,
                }}
              >
                {char}
              </span>
            ))}
          </div>

          <p className="ihd-v7-slogan mt-2 text-sm font-medium italic tracking-wide text-white/95 sm:text-base">
            {BRAND_SLOGAN}
          </p>
          <span
            aria-hidden="true"
            className="ihd-v7-underline mt-1 block h-[2px] w-full bg-gradient-to-r from-[#F18CB5] via-white to-transparent"
          />

          <span
            aria-hidden="true"
            className="ihd-v7-shine pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/50 to-transparent"
          />
        </div>
      </div>

      <span className="sr-only">{`${BRAND_NAME} – ${BRAND_SLOGAN}`}</span>
    </div>
  );
}
