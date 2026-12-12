"use client";

import Link from "next/link";
import {
  Briefcase,
  Car,
  FileBadge2,
  Fingerprint,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPin,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePublicCategories } from "@/hooks/usePublicContent";

const CATEGORY_ICONS: Record<string, typeof Landmark> = {
  Fingerprint,
  FileBadge2,
  Landmark,
  GraduationCap,
  Car,
  HeartPulse,
  Briefcase,
  MapPin,
};

export function CategoriesSection() {
  const { language, t } = useLanguage();
  const { data: categories = [], isLoading } = usePublicCategories(language);

  return (
    <section
      id="categories"
      className="border-y border-[#EADFE3] bg-[#F8F5F6] py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#643143]">
            {t("home.categoriesEyebrow")}
          </span>
          <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#292329] sm:text-3xl">
            {t("home.categoriesTitle")}
          </h2>
          <p className="mt-2 text-sm text-[#766B71]">
            {t("home.categoriesSubtext")}
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-40 animate-pulse rounded-2xl border border-[#EADFE3] bg-white p-5"
                />
              ))
            : categories.map((category) => {
                const Icon = CATEGORY_ICONS[category.iconName] || Landmark;
                return (
                  <Link
                    key={category.slug}
                    href={`/categories/${category.slug}`}
                    className="group rounded-2xl border border-[#EADFE3] bg-white p-5 transition-all hover:border-[#643143]/40 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143] transition-colors group-hover:bg-[#643143] group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-right text-[11px] font-medium text-[#766B71]">
                        {category.serviceCountLabel}
                      </span>
                    </div>
                    <h3 className="mt-4 font-heading text-base font-semibold text-[#292329]">
                      {category.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#766B71]">
                      {category.description}
                    </p>
                  </Link>
                );
              })}
        </div>
      </div>
    </section>
  );
}
