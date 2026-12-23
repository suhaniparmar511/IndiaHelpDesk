"use client";

import { useRef, useState } from "react";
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
      className="group flex h-[212px] w-[248px] shrink-0 flex-col justify-between rounded-2xl border border-[#EADFE3] bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#643143]/45 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#643143] sm:w-[268px] lg:w-[280px]"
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
  const viewportRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  const handleScrollBy = (direction: "left" | "right") => {
    const el = viewportRef.current;
    if (!el) return;
    setIsPaused(true);
    const delta = direction === "left" ? -320 : 320;
    el.scrollBy({ left: delta, behavior: "smooth" });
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
              onClick={() => handleScrollBy("left")}
              aria-label="Scroll categories left"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EADFE3] bg-white text-[#292329] transition-colors hover:border-[#643143] hover:text-[#643143] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScrollBy("right")}
              aria-label="Scroll categories right"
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
            ref={viewportRef}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
            className="ihd-marquee-viewport overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6 lg:px-8"
            aria-label="Government service categories carousel"
          >
            <div
              className="ihd-marquee-track gap-4"
              style={isPaused ? { animationPlayState: "paused" } : undefined}
            >
              {categories.map((category) => (
                <CategoryCard
                  key={`a-${category.slug}`}
                  category={category}
                  exploreLabel={t("carousel.exploreServices")}
                />
              ))}
              {categories.map((category) => (
                <CategoryCard
                  key={`b-${category.slug}`}
                  category={category}
                  exploreLabel={t("carousel.exploreServices")}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
