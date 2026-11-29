import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Demo build: public agency site. "/" is the agency home (indexable). Private
// surfaces (/login, /admin) are disallowed in robots. Session-based routes are
// not used by the demo build.
const PUBLIC_EXACT = ["/", "/login", "/privacy", "/removal"];
const PUBLIC_PREFIXES = ["/_next/", "/api/auth/", "/api/webhooks/", "/api/track/", "/api/photo/", "/api/cron/"];
const STATIC_ASSET = /\.(ico|png|jpe?g|svg|webp|gif|txt|xml|rss|atom|webmanifest|css|js|map|woff2?)$/i;
const DEMO_PAGE = /^\/[a-z]+\/[0-9A-Z]{10}$/;

function isPublic(request: NextRequest, path: string) {
  const method = request.method;
  if (PUBLIC_EXACT.includes(path) || STATIC_ASSET.test(path) || DEMO_PAGE.test(path)) return true;
  if (PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix))) return true;
  // Business owners submit these anonymously from demo pages.
  if ((path === "/api/leads" || path === "/api/inquiries" || path === "/api/erasure") && method === "POST") return true;
  // Demo pages read the public config (GET).
  if (path === "/api/config" && method === "GET") return true;
  return false;
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (isPublic(request, path)) return NextResponse.next();
  // Demo build has no protected routes beyond what isPublic already allows.
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };