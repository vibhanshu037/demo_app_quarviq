import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb, LeadModel } from "@/lib/mongodb";
import { logger, requestLog } from "@/lib/logger";
import { notifyOwner } from "@/lib/notify";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const KEY_PATTERN = /^[A-Z0-9]{10}$/;

const schema = z.object({
  slug: z.string().trim().min(1).max(40),
  phone: z.string().trim().min(10).max(20),
});

/** Normalizes Indian mobile numbers to the last 10 digits for ownership verification. */
function mobileDigits(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export async function POST(request: Request) {
  const log = requestLog(request, "/api/erasure");
  const limit = rateLimit(clientKey(request, "erasure"), 5, 60 * 60_000);
  if (!limit.ok) {
    log.finish(429, { reason: "rate_limited" });
    return NextResponse.json({ error: "Too many removal attempts from this device - please try again later or email us." }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !KEY_PATTERN.test(parsed.data.slug)) {
    log.finish(400, { reason: "invalid_payload" });
    return NextResponse.json({ error: "Enter the demo page reference and the mobile number it lists." }, { status: 400 });
  }
  const connection = await connectDb();
  if (!connection) {
    log.finish(503, { reason: "mongodb_not_configured" });
    return NextResponse.json({ error: "Could not process the request right now - please email us instead." }, { status: 503 });
  }
  const db = connection.connection;
  const lead = await LeadModel.findOne({ key: parsed.data.slug }).select("name phone phoneE164").lean();
  const requester = mobileDigits(parsed.data.phone);
  const ownerDigits = new Set([(lead?.phone ?? ""), (lead?.phoneE164 ?? "")].map(mobileDigits).filter((value) => value.length >= 10));
  // No user enumeration: an unknown ref or a phone mismatch both return the same "not found or not verified" 404.
  if (!lead || !ownerDigits.has(requester)) {
    logger.warn({ event: "erasure.rejected", requestId: log.requestId, slug: parsed.data.slug }, "Erasure request not verified");
    return NextResponse.json({ error: "We could not verify that reference with that mobile number. Check both, or email us." }, { status: 404 });
  }
  const now = new Date();
  const dueAt = new Date(now.getTime() + 7 * 86_400_000);
  // Verified requests are scheduled, not executed inline: the leadgen scheduler's
  // removal cron deletes the page and its data when the 7-day window elapses.
  await db.collection("removal_requests").updateOne(
    { slug: parsed.data.slug, status: "pending" },
    { $setOnInsert: { slug: parsed.data.slug, status: "pending", requestedAt: now, dueAt } },
    { upsert: true },
  );
  logger.info({ event: "removal.requested", requestId: log.requestId, slug: parsed.data.slug }, "Verified removal request scheduled (7-day window)");
  void notifyOwner(`🗑 Verified removal request for ${lead.name} (ref ${parsed.data.slug}) - page and data will be deleted within a week.`);
  log.finish(200, { slug: parsed.data.slug });
  return NextResponse.json({ ok: true, dueAt: dueAt.toISOString() });
}
