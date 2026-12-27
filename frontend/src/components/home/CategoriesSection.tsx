"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  Baby,
  BriefcaseBusiness,
  Building2,
  CarFront,
  ChevronLeft,
  ChevronRight,
  FileBadge,
  Fingerprint,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  MonitorSmartphone,
  Plane,
  ReceiptText,
  Scale,
  ShoppingBasket,
  TrainFront,
  Users,
  Vote,
  Wallet,
  Wheat,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePublicCategories } from "@/hooks/usePublicContent";
import type { ServiceCategory } from "@/types";

const DEFAULT_SPEED_PX_PER_SEC = 38; // Configurable 30–45 px/s continuous speed
const CARD_STEP_PX = 296;

const CATEGORY_ICONS: Record<string, typeof Landmark> = {
  Fingerprint,
  ReceiptText,
  FileBadge,
  FileBadge2: FileBadge,
  Vote,
  Plane,
  CarFront,
  Car: CarFront,
  GraduationCap,
  HeartPulse,
  Wheat,
  Sprout: Wheat,
  BriefcaseBusiness,
  Briefcase: BriefcaseBusiness,
  Building2,
  Wallet,
  Users,
  Baby,
  Accessibility,
  ShoppingBasket,
  Utensils: ShoppingBasket,
  House,
  Home: House,
  Scale,
  MapPin: Scale,
  TrainFront,
  MonitorSmartphone,
  Landmark,
};

function CategoryCard({
  category,
  exploreLabel,
}: {
  category: ServiceCategory;
  exploreLabel: string;
}) {
  const Icon = CATEGORY_ICONS[category.iconName] || Landmark;

  return (
    <Link
      href={`/services/category/${category.slug}`}
      draggable={false}
      className="group flex h-[212px] w-[248px] shrink-0 select-none flex-col justify-between rounded-2xl border border-[#EADFE3] bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#643143]/45 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#643143] sm:w-[268px] lg:w-[280px]"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143] transition-colors group-hover:bg-[#643143] group-hover:text-white">
            <Icon className="h-5 w-5" />
          </span>
          <span className="rounded-full border border-[#EADFE3] bg-[#F8F5F6] px-2.5 py-0.5 text-[11px] font-medium text-[#766B71]">
            {category.serviceCountLabel}
          </span>
        </div>

        <h3 className="mt-4 line-clamp-1 font-heading text-base font-semibold text-[#292329] group-hover:text-[#643143]">
          {category.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#766B71]">
          {category.description}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-[#EADFE3]/70 pt-3 text-xs font-semibold text-[#643143]">
        <span>{exploreLabel}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}

export function CategoriesSection() {
  const { language, t } = useLanguage();
  const { data: categories = [], isLoading } = usePublicCategories(language);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);

  const offsetRef = useRef(0);
  const groupWidthRef = useRef(0);
  const isHoverPausedRef = useRef(false);
  const isFocusPausedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const reducedMotionRef = useRef(false);

  // Smooth manual arrow tween state
  const tweenRef = useRef<{
    active: boolean;
    startOffset: number;
    delta: number;
    startTime: number;
    durationMs: number;
  }>({
    active: false,
    startOffset: 0,
    delta: 0,
    startTime: 0,
    durationMs: 320,
  });

  const wrapOffset = useCallback((val: number, width: number) => {
    if (width <= 0) return 0;
    let next = val % width;
    if (next < 0) next += width;
    return next;
  }, []);

  const applyTransform = useCallback(
    (rawOffset: number) => {
      const track = trackRef.current;
      const width = groupWidthRef.current;
      if (!track || width <= 0) return;
      const wrapped = wrapOffset(rawOffset, width);
      offsetRef.current = wrapped;
      track.style.transform = `translate3d(-${wrapped}px, 0, 0)`;
    },
    [wrapOffset]
  );

  // Measure exact first-group width and keep updated on resize
  useEffect(() => {
    const measure = () => {
      if (firstGroupRef.current) {
        groupWidthRef.current = firstGroupRef.current.offsetWidth;
        applyTransform(offsetRef.current);
      }
    };
    measure();

    if (typeof ResizeObserver !== "undefined" && firstGroupRef.current) {
      const ro = new ResizeObserver(measure);
      ro.observe(firstGroupRef.current);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [applyTransform, categories.length, isLoading]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Single unified requestAnimationFrame loop (GPU translate3d, zero React re-renders)
  useEffect(() => {
    if (isLoading || categories.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      let width = groupWidthRef.current;
      if (width <= 0 && firstGroupRef.current) {
        width = firstGroupRef.current.offsetWidth;
        groupWidthRef.current = width;
      }

      if (width > 0) {
        if (tweenRef.current.active) {
          const elapsed = now - tweenRef.current.startTime;
          const progress = Math.min(1, elapsed / tweenRef.current.durationMs);
          // Smooth ease-out cubic for manual arrow step
          const eased = 1 - Math.pow(1 - progress, 3);
          applyTransform(
            tweenRef.current.startOffset + tweenRef.current.delta * eased
          );
          if (progress >= 1) {
            tweenRef.current.active = false;
          }
        } else {
          const paused =
            isHoverPausedRef.current ||
            isFocusPausedRef.current ||
            isDraggingRef.current;

          if (!paused) {
            const speed = reducedMotionRef.current
              ? 18
              : DEFAULT_SPEED_PX_PER_SEC;
            applyTransform(offsetRef.current + speed * dt);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [applyTransform, categories.length, isLoading]);

  const handleStep = useCallback((direction: "left" | "right") => {
    const delta = direction === "right" ? CARD_STEP_PX : -CARD_STEP_PX;
    tweenRef.current = {
      active: true,
      startOffset: offsetRef.current,
      delta,
      startTime: performance.now(),
      durationMs: 320,
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    tweenRef.current.active = false;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 5) {
      hasDraggedRef.current = true;
    }
    applyTransform(dragStartOffsetRef.current - dx);
  };

  const handlePointerUpOrCancel = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    window.setTimeout(() => {
      hasDraggedRef.current = false;
    }, 50);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (hasDraggedRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleStep("left");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleStep("right");
    }
  };

  return (
    <section
      id="categories"
      className="border-y border-[#EADFE3] bg-[#F8F5F6] py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#643143]">
              {t("home.categoriesEyebrow")}
            </span>
            <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#292329] sm:text-3xl">
              {t("carousel.heading")}
            </h2>
            <p className="mt-2 text-sm font-medium text-[#292329]">
              {t("carousel.subtitle")}
            </p>
            <p className="mt-1 text-xs text-[#766B71] sm:text-sm">
              {t("carousel.supporting")}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => handleStep("left")}
              aria-label="Previous category"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EADFE3] bg-white text-[#292329] transition-colors hover:border-[#643143] hover:text-[#643143] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep("right")}
              aria-label="Next category"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EADFE3] bg-white text-[#292329] transition-colors hover:border-[#643143] hover:text-[#643143] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <Link
              href="/services"
              className="ml-1 inline-flex items-center gap-1 rounded-xl border border-[#EADFE3] bg-white px-3.5 py-2 text-xs font-semibold text-[#643143] transition-colors hover:border-[#643143]"
            >
              {t("carousel.allServices")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <div className="mx-auto flex max-w-7xl gap-4 overflow-hidden px-4 sm:px-6 lg:px-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-[212px] w-[268px] shrink-0 animate-pulse rounded-2xl border border-[#EADFE3] bg-white p-5"
              />
            ))}
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Government service categories carousel"
            onMouseEnter={() => {
              isHoverPausedRef.current = true;
            }}
            onMouseLeave={() => {
              isHoverPausedRef.current = false;
              handlePointerUpOrCancel();
            }}
            onFocus={() => {
              isFocusPausedRef.current = true;
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                isFocusPausedRef.current = false;
              }
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            onClickCapture={handleClickCapture}
            onKeyDown={handleKeyDown}
            style={{ touchAction: "pan-y" }}
            className={`overflow-hidden px-4 pb-2 focus-visible:outline-2 focus-visible:outline-[#643143] sm:px-6 lg:px-8 ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            <div ref={trackRef} className="flex w-max will-change-transform">
              <div ref={firstGroupRef} className="flex shrink-0 gap-4 pr-4">
                {categories.map((category) => (
                  <CategoryCard
                    key={`a-${category.slug}`}
                    category={category}
                    exploreLabel={t("carousel.exploreServices")}
                  />
                ))}
              </div>
              <div
                className="flex shrink-0 gap-4 pr-4"
                aria-hidden="true"
              >
                {categories.map((category) => (
                  <CategoryCard
                    key={`b-${category.slug}`}
                    category={category}
                    exploreLabel={t("carousel.exploreServices")}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
