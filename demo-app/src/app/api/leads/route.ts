import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/mongodb";
import { logger, requestLog } from "@/lib/logger";
import { notifyOwner } from "@/lib/notify";
import { NAME_PATTERN, PHONE_PATTERN, validIndianMobile } from "@/lib/claim";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { encryptSecret } from "@/lib/crypto";

const schema = z.object({
  slug: z.string().min(1).max(40),
  businessName: z.string().trim().min(1).max(120),
  category: z.string().trim().max(30).optional().default(""),
  name: z.string().trim().min(3).max(30).regex(NAME_PATTERN, "Name must be 3-30 letters (A-Z, a-z and spaces) only."),
  phone: z.string().regex(PHONE_PATTERN, "Phone must be exactly 10 digits."),
  message: z.string().trim().max(1000).optional().default(""),
  // DPDP: explicit consent + adult declaration must be given at collection; the UI
  // disables the button until both are ticked, the API refuses without them.
  consent: z.literal(true, { error: "Please accept the privacy notice to continue." }),
  adult: z.literal(true, { error: "You must confirm you are 18 or older." }),
  submittedAt: z.string().datetime().optional(),
});

export async function POST(request: Request) {
  const log = requestLog(request, "/api/leads");
  const limit = rateLimit(clientKey(request, "leads"), 10, 60 * 60_000);
  if (!limit.ok) {
    log.finish(429, { reason: "rate_limited" });
    return NextResponse.json({ error: "Too many requests from this device - please try again later or WhatsApp us directly." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    log.finish(400, { reason: "invalid_payload" });
    return NextResponse.json({ error: "Please provide your name and phone number." }, { status: 400 });
  }
  if (!validIndianMobile(parsed.data.phone)) {
    log.finish(400, { reason: "invalid_phone" });
    return NextResponse.json({ error: "Please enter a valid 10-digit Indian mobile number." }, { status: 400 });
  }
  const connection = await connectDb();
  if (!connection) {
    log.finish(503, { reason: "mongodb_not_configured" });
    return NextResponse.json({ error: "Could not save your request right now - please WhatsApp us instead." }, { status: 503 });
  }
  const db = connection.connection;
  const now = new Date();
  const userAgent = request.headers.get("user-agent") ?? "";
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "";
  const { name, phone, message, submittedAt, ...publicFields } = parsed.data;
  // Personal data is encrypted at rest (DPDP s.8(5)); the ref/slug stays plain for lookups.
  const secretIp = encryptSecret(ip);
  const submitted = submittedAt ? new Date(submittedAt) : now;
  await db.collection("claim_requests").insertOne({ ...publicFields, name: encryptSecret(name), phone: encryptSecret(phone), message: encryptSecret(message), ip: secretIp, submittedAt: submitted, consentAt: now, createdAt: now, userAgent });
  await db.collection("demo_events").insertOne({ key: parsed.data.slug, event: "form_submit", payload: message, category: parsed.data.category, visitorId: "", device: "", referrer: "", userAgent, ip: secretIp, preview: false, admin: false, at: now });
  logger.info({ event: "claim.request", requestId: log.requestId, slug: parsed.data.slug, category: parsed.data.category }, "Demo claim callback requested");
  const categoryLabel = parsed.data.category || "business";
  await notifyOwner(`📝 Callback request for ${parsed.data.businessName} (${categoryLabel}, ref ${parsed.data.slug}) from ${name} · ${phone}${message ? ` · wants: ${message}` : ""}`);
  log.finish(201, { slug: parsed.data.slug });
  return NextResponse.json({ ok: true }, { status: 201 });
}
