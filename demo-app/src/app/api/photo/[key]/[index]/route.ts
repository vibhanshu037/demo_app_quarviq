import { NextResponse } from "next/server";
import { getBusiness } from "@/lib/businesses";
import { getPublicBusinessByKey } from "@/lib/mongodb";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

export async function GET(request: Request, { params }: { params: Promise<Record<string, string>> }) {
  const { key, index } = await params;
  const business = getBusiness(key) ?? await getPublicBusinessByKey(key);
  const photo = business?.photos?.[Number(index)];
  if (!photo || !env.GOOGLE_MAPS_API_KEY) return new NextResponse("Not found", { status: 404 });
  const url = `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=1200&key=${env.GOOGLE_MAPS_API_KEY}`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) {
      logger.warn({ event: "photo.upstream_error", key, index, status: response.status }, "Google photo fetch failed");
      return new NextResponse("Photo unavailable", { status: 502 });
    }
    const body = await response.arrayBuffer();
    return new NextResponse(body, { headers: { "Content-Type": response.headers.get("content-type") ?? "image/jpeg", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
  } catch (error) {
    logger.error({ event: "photo.fetch_error", key, index, err: error }, "Google photo fetch errored");
    return new NextResponse("Photo unavailable", { status: 502 });
  }
}
