import { customAlphabet } from "nanoid";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";
import { CATEGORIES } from "./businesses";

export const generateLeadKey = customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 10);
export const scrapeSchema = z.object({
  city: z.string().trim().min(1).max(100),
  area: z.string().trim().max(100).optional().default(""),
  businessType: z.string().trim().min(1).max(80),
  maxResults: z.number().int().min(1).max(200).default(60),
});
export const outreachSchema = z.object({ businessKey: z.string().min(10), phone: z.string().min(5), message: z.string().min(1).max(4096), buttonId: z.string().min(1).max(40), activityId: z.string().max(40).optional().default(""), delayMs: z.number().int().min(0).max(365 * 86_400_000).default(5 * 86_400_000) });
export const categorySchema = z.enum(CATEGORIES);
export function normalizePhone(phone: string, defaultCountry = process.env.DEFAULT_COUNTRY_CODE ?? "IN") {
  const parsed = parsePhoneNumberFromString(phone, defaultCountry as never);
  return parsed?.isValid() ? parsed.number : null;
}
export function renderTemplate(template: string, values: { name: string; demoUrl: string }) {
  return template.replaceAll("{{name}}", values.name).replaceAll("{{demoUrl}}", values.demoUrl);
}
export function isOptOut(text: string) { return /\b(stop|unsubscribe|not interested)\b/i.test(text); }

/**
 * Locality + city from a Google formatted address: the segment just before the city
 * ("…Ashok Van, Dahisar East, Mumbai, Maharashtra 400068, India" -> Dahisar East / Mumbai).
 * The 6-digit pin sits in the state segment, which anchors the pair; without a pin the
 * tail pattern …, area, city, state, country is used. Falls back to empty strings.
 */
export function parseLocality(address: string): { area: string; city: string; pincode: string } {
  const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
  const pinIdx = parts.findIndex((part) => /\b\d{6}\b/.test(part));
  const pincode = pinIdx >= 0 ? (parts[pinIdx].match(/\b\d{6}\b/) ?? [""])[0] : "";
  if (pinIdx >= 2) return { area: parts[pinIdx - 2], city: parts[pinIdx - 1], pincode };
  if (pinIdx === 1) return { area: "", city: parts[0], pincode };
  if (pinIdx === -1 && parts.length >= 4) return { area: parts[parts.length - 4], city: parts[parts.length - 3], pincode };
  return { area: "", city: "", pincode };
}

// ASCII only: emoji get mangled by the whatsapp:// / wa.me URL handlers on some Windows clients.
// *bold* and _italic_ are WhatsApp's own formatting markers.
export const DEFAULT_TEMPLATES = {
  first: "Hi *{{name}}* team,\n\nWe noticed your business doesn't have a website yet - so we built a *free demo* of how it could look:\n\n{{demoUrl}}\n\nIf you like it, just reply here and we'll make it live for you.\n\n_Reply STOP to opt out._",
  followUp: "Hi *{{name}}* team,\n\nFollowing up on the *free website demo* we shared with you:\n\n{{demoUrl}}\n\nIt's ready whenever you are - would you like us to make it live?\n\n_Reply STOP to opt out._",
};
