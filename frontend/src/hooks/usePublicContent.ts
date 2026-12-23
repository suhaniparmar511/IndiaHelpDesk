"use client";

import { useQuery } from "@tanstack/react-query";
import { publicContentService } from "@/services/publicContentService";
import type { LanguageCode } from "@/types";

export const PUBLIC_CONTENT_KEYS = {
  all: ["public"] as const,
  categories: (lang: LanguageCode) =>
    [...PUBLIC_CONTENT_KEYS.all, "categories", lang] as const,
  featuredServices: (lang: LanguageCode) =>
    [...PUBLIC_CONTENT_KEYS.all, "services", "featured", lang] as const,
  services: (params: Record<string, unknown>) =>
    [...PUBLIC_CONTENT_KEYS.all, "services", "list", params] as const,
  serviceBySlug: (slug: string, lang: LanguageCode) =>
    [...PUBLIC_CONTENT_KEYS.all, "services", "detail", slug, lang] as const,
  featuredSchemes: (lang: LanguageCode) =>
    [...PUBLIC_CONTENT_KEYS.all, "schemes", "featured", lang] as const,
  schemes: (params: Record<string, unknown>) =>
    [...PUBLIC_CONTENT_KEYS.all, "schemes", "list", params] as const,
  schemeBySlug: (slug: string, lang: LanguageCode) =>
    [...PUBLIC_CONTENT_KEYS.all, "schemes", "detail", slug, lang] as const,
  search: (q: string, lang: LanguageCode) =>
    [...PUBLIC_CONTENT_KEYS.all, "search", q, lang] as const,
  geography: (type?: "state" | "ut") =>
    [...PUBLIC_CONTENT_KEYS.all, "geography", type || "all"] as const,
};

export function usePublicCategories(lang: LanguageCode) {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.categories(lang),
    queryFn: () => publicContentService.listCategories(lang),
  });
}

export function useFeaturedServices(lang: LanguageCode) {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.featuredServices(lang),
    queryFn: () => publicContentService.listFeaturedServices(lang),
  });
}

export function usePublicServices(params: {
  lang?: LanguageCode;
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  subcategory?: string;
  state?: string;
  district?: string;
  governmentLevel?: string;
  includeCentral?: string;
  sort?: string;
}) {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.services(params),
    queryFn: () => publicContentService.listServices(params),
  });
}

export function usePublicServiceBySlug(slug: string, lang: LanguageCode) {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.serviceBySlug(slug, lang),
    queryFn: () => publicContentService.getServiceBySlug(slug, lang),
    enabled: Boolean(slug),
  });
}

export function useFeaturedSchemes(lang: LanguageCode) {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.featuredSchemes(lang),
    queryFn: () => publicContentService.listFeaturedSchemes(lang),
  });
}

export function usePublicSchemes(params: {
  lang?: LanguageCode;
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  state?: string;
  audience?: string;
  sort?: string;
}) {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.schemes(params),
    queryFn: () => publicContentService.listSchemes(params),
  });
}

export function usePublicSchemeBySlug(slug: string, lang: LanguageCode) {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.schemeBySlug(slug, lang),
    queryFn: () => publicContentService.getSchemeBySlug(slug, lang),
    enabled: Boolean(slug),
  });
}

export function usePublicSearch(q: string, lang: LanguageCode) {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.search(q, lang),
    queryFn: () => publicContentService.searchAll({ q, lang }),
  });
}

export function usePublicGeography(type?: "state" | "ut") {
  return useQuery({
    queryKey: PUBLIC_CONTENT_KEYS.geography(type),
    queryFn: () => publicContentService.listGeography(type),
  });
}
