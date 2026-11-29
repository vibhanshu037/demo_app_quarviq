import type { MetadataRoute } from "next";
import { absoluteBaseUrl, IS_DEMO_ROLE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!IS_DEMO_ROLE) return [];
  const base = absoluteBaseUrl();
  const now = new Date();
  // Only indexable public pages. Per-business sample pages are deliberately
  // excluded: they carry noindex and must never appear in search results.
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/removal`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
