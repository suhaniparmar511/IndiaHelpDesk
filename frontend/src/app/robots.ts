import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/profile", "/bookmarks", "/login", "/register"],
    },
    sitemap: "https://indiahelpdesk.in/sitemap.xml",
  };
}
