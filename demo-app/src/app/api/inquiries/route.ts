import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/mongodb";
import mongoose from "mongoose";
import { requestLog } from "@/lib/logger";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { encryptSecret } from "@/lib/crypto";
import { NAME_PATTERN } from "@/lib/claim";

const schema = z.object({
  name: z.string().trim().min(3).max(30).regex(NAME_PATTERN, "Name must be 3-30 letters (A-Z, a-z and spaces) only."),
  email: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(2000),
  consent: z.literal(true, { error: "Please accept the privacy notice to continue." }),
  adult: z.literal(true, { error: "You must confirm you are 18 or older." }),
  submittedAt: z.string().datetime().optional(),
});
const inquirySchema = new mongoose.Schema({
  name: String, email: String, message: String,
  consent: Boolean, adult: Boolean, consentAt: Date, submittedAt: Date,
  createdAt: { type: Date, default: Date.now },
});
const Inquiry = mongoose.models.Inquiry ?? mongoose.model("Inquiry", inquirySchema);

export async function POST(request: Request) {
  const log = requestLog(request, "/api/inquiries");
  const limit = rateLimit(clientKey(request, "inquiries"), 10, 60 * 60_000);
  if (!limit.ok) {
    log.finish(429, { reason: "rate_limited" });
    return NextResponse.json({ error: "Too many requests from this device - please try again later." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    log.finish(400, { reason: "invalid_inquiry" });
    return NextResponse.json({ error: "Please provide a name, valid email, and message." }, { status: 400 });
  }
  const connection = await connectDb();
  if (connection) {
    const now = new Date();
    // Personal data encrypted at rest (DPDP s.8(5)); consent trail kept plain for auditability.
    await Inquiry.create({ name: encryptSecret(parsed.data.name), email: encryptSecret(parsed.data.email), message: encryptSecret(parsed.data.message), consent: true, adult: true, consentAt: now, submittedAt: parsed.data.submittedAt ? new Date(parsed.data.submittedAt) : now });
  }
  log.finish(201, { persisted: Boolean(connection) });
  return NextResponse.json({ ok: true, persisted: Boolean(connection) }, { status: 201 });
}
