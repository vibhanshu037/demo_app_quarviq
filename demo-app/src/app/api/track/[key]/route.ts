import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import type { Connection } from "mongoose";
import { connectDb, incrementDemoView, LeadModel } from "@/lib/mongodb";
import { logger } from "@/lib/logger";
import { notifyOwner } from "@/lib/notify";
import { cookieName, verifySessionToken } from "@/lib/session-token";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { encryptSecret } from "@/lib/crypto";

// Uppercase alphanumeric 10-char keys. Deliberately looser than the scrape alphabet:
// the hardcoded demo keys in lib/businesses.ts include characters like "1".
const KEY_PATTERN = /^[A-Z0-9]{10}$/;

// Keep admin aggregations fast as demo_events grows.
let indexPromise: Promise<unknown> | null = null;
function ensureEventIndex(db: Connection) {
  if (!indexPromise) indexPromise = db.collection("demo_events").createIndex({ key: 1, event: 1, at: -1 }).catch((error) => logger.warn({ event: "demo_events.index_failed", err: error }, "Could not create demo_events index"));
  return indexPromise;
}

const bodySchema = z.object({
  event: z.enum(["page_view", "scroll_75", "chip_select", "click_claim_whatsapp", "click_call", "click_copy_link", "form_submit"]).default("page_view"),
  payload: z.string().max(300).optional().default(""),
  category: z.string().max(30).optional().default(""),
  visitorId: z.string().max(64).optional().default(""),
  device: z.string().max(20).optional().default(""),
  referrer: z.string().max(500).optional().default(""),
  preview: z.boolean().optional().default(false),
});

export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!KEY_PATTERN.test(key)) return NextResponse.json({ error: "Invalid key" }, { status: 400 });
  const limit = rateLimit(clientKey(request, "track"), 120, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } });
  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid tracking payload" }, { status: 400 });
  const { event, payload, category, visitorId, device, referrer, preview } = parsed.data;
  // The studio owner's own visits (?preview=1 or a valid leadgen session) are recorded but never notified.
  const admin = !preview && Boolean(await verifySessionToken((await cookies()).get(cookieName)?.value));
  const userAgent = request.headers.get("user-agent") ?? "";
  const rawIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";
  const ip = encryptSecret(rawIp); // personal data at rest stays encrypted (DPDP s.8(5))
  const connection = await connectDb();
  if (connection) {
    void ensureEventIndex(connection.connection);
    await connection.connection.collection("demo_events").insertOne({ key, event, payload, category, visitorId, device, referrer, userAgent, ip, preview, admin, at: new Date() });
  }
  let views = 0;
  if (event === "page_view") {
    const result = await incrementDemoView(key, { at: new Date(), userAgent, referer: referrer || request.headers.get("referer") || "", ip });
    views = result?.demoViews?.count ?? 0;
  }
  logger.info({ event: "demo.tracked", key, kind: event, payload, visitorId, device, preview, admin }, "Demo event tracked");

  if (connection && !preview && !admin) {
    const events = connection.connection.collection("demo_events");
    if (event === "page_view") {
      const priorViews = await events.countDocuments({ key, event: "page_view", preview: false, admin: false });
      if (priorViews === 1) {
        const lead = await LeadModel.findOne({ key }).select("name").lean();
        void notifyOwner(`👀 ${lead?.name ?? key} demo was just opened (ref ${key})`);
      }
    } else if (event === "click_claim_whatsapp") {
      const lead = await LeadModel.findOne({ key }).select("name category").lean();
      const label = category || (lead?.category as string | undefined) || "business";
      void notifyOwner(`🔥 ${lead?.name ?? key} (${label}) owner wants: ${payload || "a website"} (ref ${key})`);
    }
  }
  return NextResponse.json({ ok: true, views });
}
