import type { MetadataRoute } from "next";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function fetchSlugs(path: string): Promise<Array<{ slug: string; updatedAt?: string }>> {
  try {
    const res = await fetch(`${apiBaseUrl}${path}`, { cache: "no-store" });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: Array<{ slug?: string; updatedAt?: string }>;
    };
    return (json.data ?? [])
      .filter((item): item is { slug: string; updatedAt?: string } =>
        Boolean(item.slug)
      );
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://indiahelpdesk.in";
  const staticRoutes = [
    "",
    "/services",
    "/schemes",
    "/search",
    "/assistant",
    "/eligibility",
    "/checklist",
    "/states",
    "/about",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
    "/disclaimer",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date("2026-12-10"),
  }));

  const [services, schemes, categories] = await Promise.all([
    fetchSlugs("/services?limit=100"),
    fetchSlugs("/schemes?limit=100"),
    fetchSlugs("/categories"),
  ]);

  const serviceRoutes = services.map((s) => ({
    url: `${baseUrl}/services/${s.slug}`,
    lastModified: s.updatedAt ? new Date(s.updatedAt) : new Date(),
  }));

  const schemeRoutes = schemes.map((s) => ({
    url: `${baseUrl}/schemes/${s.slug}`,
    lastModified: s.updatedAt ? new Date(s.updatedAt) : new Date(),
  }));

  const categoryRoutes = categories.map((c) => ({
    url: `${baseUrl}/categories/${c.slug}`,
    lastModified: c.updatedAt ? new Date(c.updatedAt) : new Date(),
  }));

  return [...staticRoutes, ...serviceRoutes, ...schemeRoutes, ...categoryRoutes];
}
