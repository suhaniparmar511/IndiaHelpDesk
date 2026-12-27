"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface StepperItem {
  id: string;
  label: string;
}

interface ServiceStepperProps {
  steps: StepperItem[];
  activeStepId: string;
  onSelectStep: (stepId: string) => void;
  ariaLabel: string;
  progressText: string;
  previousLabel: string;
  nextLabel: string;
}

function stripStepPrefix(label: string): string {
  return label.replace(/^[\d०-९]+[\.\)]\s*/, "").trim();
}

export function ServiceStepper({
  steps,
  activeStepId,
  onSelectStep,
  ariaLabel,
  progressText,
  previousLabel,
  nextLabel,
}: ServiceStepperProps) {
  const stepButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === activeStepId)
  );

  useEffect(() => {
    const activeButton = stepButtonRefs.current[activeIndex];
    if (!activeButton) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    activeButton.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeIndex]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let targetIndex: number | null = null;
    if (e.key === "ArrowRight") {
      targetIndex = Math.min(steps.length - 1, index + 1);
    } else if (e.key === "ArrowLeft") {
      targetIndex = Math.max(0, index - 1);
    } else if (e.key === "Home") {
      targetIndex = 0;
    } else if (e.key === "End") {
      targetIndex = steps.length - 1;
    }

    if (targetIndex !== null && targetIndex !== index) {
      e.preventDefault();
      const targetStep = steps[targetIndex];
      if (targetStep) {
        stepButtonRefs.current[targetIndex]?.focus();
        onSelectStep(targetStep.id);
      }
    }
  };

  const progressPercentage =
    steps.length > 1 ? (activeIndex / (steps.length - 1)) * 100 : 0;

  return (
    <nav
      aria-label={ariaLabel}
      className="sticky top-[4.25rem] z-30 rounded-2xl border border-[#EADFE3] bg-white/95 px-3 py-3 shadow-sm backdrop-blur-md sm:px-5 sm:py-3.5"
    >
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="inline-flex items-center rounded-full bg-[#F8F5F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#643143]">
          {progressText}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const prev = steps[Math.max(0, activeIndex - 1)];
              if (prev) onSelectStep(prev.id);
            }}
            disabled={activeIndex === 0}
            aria-label={previousLabel}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#EADFE3] bg-white px-2 text-xs font-medium text-[#292329] transition-colors hover:bg-[#F8F5F6] hover:text-[#643143] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{previousLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const next = steps[Math.min(steps.length - 1, activeIndex + 1)];
              if (next) onSelectStep(next.id);
            }}
            disabled={activeIndex === steps.length - 1}
            aria-label={nextLabel}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#EADFE3] bg-white px-2 text-xs font-medium text-[#292329] transition-colors hover:bg-[#F8F5F6] hover:text-[#643143] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <span className="hidden sm:inline">{nextLabel}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-visible lg:pb-0">
        <div className="relative flex min-w-max items-start justify-between gap-2.5 px-1 lg:w-full lg:min-w-0 lg:gap-1 lg:px-0">
          {/* Connecting track behind the step circles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-7 right-7 h-0.5 bg-[#EADFE3]"
          >
            <div
              className="h-full bg-[#643143] transition-all duration-300 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          {steps.map((step, index) => {
            const isActive = index === activeIndex;
            const isCompleted = index < activeIndex;
            const cleanLabel = stripStepPrefix(step.label);

            return (
              <button
                key={step.id}
                ref={(el) => {
                  stepButtonRefs.current[index] = el;
                }}
                type="button"
                onClick={() => onSelectStep(step.id)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                aria-current={isActive ? "step" : undefined}
                aria-label={`${index + 1}. ${cleanLabel}`}
                className="group relative z-10 flex w-[76px] shrink-0 flex-col items-center focus:outline-none sm:w-[88px] lg:w-auto lg:flex-1 cursor-pointer"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs transition-all duration-200 ${
                    isActive
                      ? "scale-110 bg-[#643143] font-bold text-white ring-4 ring-[#643143]/15 shadow-sm"
                      : isCompleted
                        ? "border-2 border-[#643143] bg-[#F8F5F6] font-semibold text-[#643143]"
                        : "border border-[#EADFE3] bg-[#F8F5F6] font-medium text-[#766B71] group-hover:border-[#643143]/50 group-hover:text-[#643143]"
                  }`}
                >
                  {index + 1}
                </span>
                <span
                  className={`mt-1.5 line-clamp-2 text-center text-[11px] leading-tight transition-colors ${
                    isActive
                      ? "font-bold text-[#643143]"
                      : isCompleted
                        ? "font-medium text-[#292329]"
                        : "font-medium text-[#766B71] group-hover:text-[#292329]"
                  }`}
                >
                  {cleanLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
