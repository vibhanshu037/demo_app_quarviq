import type { MetadataRoute } from "next";
import { absoluteBaseUrl, IS_DEMO_ROLE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // The leadgen build is a private dashboard: keep every crawler out entirely.
  if (!IS_DEMO_ROLE) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  // Demo build: the agency home + compliance pages are indexable. Per-business
  // sample pages stay crawlable (their noindex meta must be seen to be honored)
  // but are excluded from the sitemap; private surfaces are disallowed.
  return {
    rules: [{ userAgent: "*", disallow: ["/api/", "/admin", "/login"] }],
    sitemap: `${absoluteBaseUrl()}/sitemap.xml`,
  };
}
