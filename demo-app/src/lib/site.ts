/**
 * Absolute base URL for SEO surfaces (sitemap, robots, canonicals, Open Graph).
 * Priority: explicit NEXT_PUBLIC_SITE_URL (set it when you attach a custom domain)
 * -> Vercel's automatic *.vercel.app deployment host -> local dev default.
 */
export function absoluteBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3001";
}

/** True only in the public demo-role build; the leadgen dashboard must never be indexed. */
export const IS_DEMO_ROLE = (process.env.APP_ROLE ?? process.env.NEXT_PUBLIC_APP_ROLE) === "demo";
