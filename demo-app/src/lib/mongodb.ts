import mongoose, { Schema } from "mongoose";
import { env } from "./env";
import type { Business } from "./businesses";
import { logger } from "./logger";

const globalForMongoose = globalThis as unknown as { mongoose?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } };
const cached = globalForMongoose.mongoose ?? { conn: null, promise: null };
globalForMongoose.mongoose = cached;

export async function connectDb() {
  if (!env.MONGODB_URI) {
    logger.warn({ event: "mongodb.not_configured" }, "MongoDB is not configured");
    return null;
  }
  if (cached.conn) return cached.conn;
  logger.debug({ event: "mongodb.connect.start", database: env.MONGODB_DB }, "Connecting to MongoDB");
  if (!cached.promise) cached.promise = mongoose.connect(env.MONGODB_URI, { dbName: env.MONGODB_DB });
  try {
    cached.conn = await cached.promise;
    logger.info({ event: "mongodb.connect.success", database: env.MONGODB_DB }, "Connected to MongoDB");
  } catch (error) {
    cached.promise = null;
    logger.error({ event: "mongodb.connect.error", database: env.MONGODB_DB, err: error }, "MongoDB connection failed");
    throw error;
  }
  return cached.conn;
}

const leadSchema = new Schema({
  key: { type: String, unique: true, index: true, required: true },
  placeId: { type: String, unique: true, index: true, required: true },
  name: { type: String, required: true },
  category: { type: String, required: true, index: true },
  googleTypes: [String], phone: String, phoneE164: String, email: String, address: String, area: String, city: String, state: String, country: String, pincode: String,
  location: { type: { type: String, enum: ["Point"] }, coordinates: { type: [Number], index: "2dsphere" } },
  rating: Number, userRatingCount: Number, description: String, priceLevel: String, openingHours: Schema.Types.Mixed,
  photos: [Schema.Types.Mixed], googleMapsUri: String, hasWebsite: { type: Boolean, default: false }, heroImage: String,
  search: Schema.Types.Mixed, status: { type: String, default: "new", index: true },
  flags: { followUp: Boolean, replied: Boolean, converted: Boolean, noPhone: Boolean },
  demoViews: { count: { type: Number, default: 0 }, firstViewedAt: Date, lastViewedAt: Date, entries: [Schema.Types.Mixed] },
  lastAction: { buttonId: String, activityId: String, at: Date },
  messages: [Schema.Types.Mixed], nextFollowUpAt: Date, followUpCount: { type: Number, default: 0 }, notes: [Schema.Types.Mixed],
  lastSyncedAt: Date,
}, { timestamps: true });
leadSchema.index({ status: 1, city: 1, category: 1 });
leadSchema.index({ "lastAction.buttonId": 1 });
leadSchema.index({ name: "text", address: "text" });
leadSchema.index({ rating: -1, createdAt: -1 });
export const LeadModel = mongoose.models.Lead ?? mongoose.model("Lead", leadSchema);

export async function getPublicBusinessByKey(key: string): Promise<Business | null> {
  const connection = await connectDb();
  if (!connection) return null;
  return LeadModel.findOne({ key, hasWebsite: false }).select("-notes -messages -assignedTo -flags").lean() as Promise<Business | null>;
}

export async function incrementDemoView(key: string, entry?: Record<string, unknown>) {
  const connection = await connectDb();
  if (!connection) return null;
  const now = new Date();
  return LeadModel.findOneAndUpdate(
    { key },
    {
      $inc: { "demoViews.count": 1 },
      $set: { "demoViews.lastViewedAt": now },
      $setOnInsert: { "demoViews.firstViewedAt": now },
      // Keep only the 50 most recent visits per lead so the array cannot grow unbounded.
      ...(entry ? { $push: { "demoViews.entries": { $each: [{ ...entry, at: now }], $slice: -50 } } } : {}),
    },
    { returnDocument: "after" },
  ).select("demoViews").lean();
}
