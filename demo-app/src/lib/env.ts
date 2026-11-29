import { z } from "zod";

const envSchema = z.object({
  MONGODB_URI: z.string().url().optional(),
  MONGODB_DB: z.string().default("local-leads"),
  GOOGLE_MAPS_API_KEY: z.string().optional(),
  DEMO_BASE_URL: z.string().url().default("http://localhost:3000"),
  AUTH_SECRET: z.string().optional(),
  DATA_ENCRYPTION_KEY: z.string().optional(),
  WHATSAPP_MODE: z.enum(["cloud", "click"]).default("click"),
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().optional(),
  WHATSAPP_VERIFY_TOKEN: z.string().optional(),
  WHATSAPP_APP_SECRET: z.string().optional(),
  CRON_SECRET: z.string().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
  ADMIN_KEY: z.string().optional(),
  DEFAULT_COUNTRY_CODE: z.string().default("IN"),
  AGENCY_NAME: z.string().default("Quarviq Studio"),
  AGENCY_PHONE: z.string().default("+91 90000 00000"),
  AGENCY_EMAIL: z.string().email().default("hello@quarviq.studio"),
  // Logging: standard pino levels; "off" silences everything. Target picks the
  // destination (terminal or append-only file); file needs a writable LOG_FILE path.
  LOG_LEVEL: z.enum(["trace", "debug", "info", "warn", "error", "fatal", "off"]).optional(),
  LOG_TARGET: z.enum(["console", "file"]).default("console"),
  LOG_FILE: z.string().default("logs/app.log"),
});
export const env = envSchema.parse({
  MONGODB_URI: process.env.MONGODB_URI,
  MONGODB_DB: process.env.MONGODB_DB,
  GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY,
  DEMO_BASE_URL: process.env.DEMO_BASE_URL,
  AUTH_SECRET: process.env.AUTH_SECRET,
  DATA_ENCRYPTION_KEY: process.env.DATA_ENCRYPTION_KEY,
  WHATSAPP_MODE: process.env.WHATSAPP_MODE,
  WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID,
  WHATSAPP_ACCESS_TOKEN: process.env.WHATSAPP_ACCESS_TOKEN,
  WHATSAPP_VERIFY_TOKEN: process.env.WHATSAPP_VERIFY_TOKEN,
  WHATSAPP_APP_SECRET: process.env.WHATSAPP_APP_SECRET,
  CRON_SECRET: process.env.CRON_SECRET,
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
  TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID,
  ADMIN_KEY: process.env.ADMIN_KEY,
  DEFAULT_COUNTRY_CODE: process.env.DEFAULT_COUNTRY_CODE,
  AGENCY_NAME: process.env.AGENCY_NAME,
  AGENCY_PHONE: process.env.AGENCY_PHONE,
  AGENCY_EMAIL: process.env.AGENCY_EMAIL,
  LOG_LEVEL: process.env.LOG_LEVEL,
  LOG_TARGET: process.env.LOG_TARGET,
  LOG_FILE: process.env.LOG_FILE,
});

// Fail closed: a production instance must never sign sessions with a known dev secret.
if (process.env.NODE_ENV === "production" && !env.AUTH_SECRET) {
  throw new Error("AUTH_SECRET must be set in the production environment - refusing to start with the development fallback.");
}
// DPDP s.8(5): personal data collected from forms must be encrypted at rest in production.
if (process.env.NODE_ENV === "production" && !env.DATA_ENCRYPTION_KEY) {
  throw new Error("DATA_ENCRYPTION_KEY must be set in the production environment - form data cannot be stored unencrypted.");
}
