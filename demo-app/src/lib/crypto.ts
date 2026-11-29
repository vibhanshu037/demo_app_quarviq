import crypto from "node:crypto";
import { env } from "./env";

// AES-256-GCM at-rest encryption for personal data collected from forms
// (DPDP Act 2023 s.8(5): "reasonable security safeguards"). Values are stored as
// "enc:v1:<iv>.<tag>.<ciphertext>" (base64); un-prefixed legacy rows are returned
// unchanged so old data keeps rendering until it ages out via the retention purge.
const PREFIX = "enc:v1:";

function key(): Buffer | null {
  const raw = env.DATA_ENCRYPTION_KEY;
  if (!raw) return null;
  const bytes = Buffer.from(raw, "base64");
  return bytes.length === 32 ? bytes : null;
}

export function encryptSecret(plain: string): string {
  const k = key();
  if (!k) return plain; // dev convenience without a key; production boot refuses this (env.ts).
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", k, iv);
  const ciphertext = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return `${PREFIX}${iv.toString("base64")}.${cipher.getAuthTag().toString("base64")}.${ciphertext.toString("base64")}`;
}

export function decryptSecret(value: string): string {
  if (!value || !value.startsWith(PREFIX)) return value;
  const k = key();
  if (!k) return "[encrypted - DATA_ENCRYPTION_KEY missing]";
  try {
    const [iv, tag, ciphertext] = value.slice(PREFIX.length).split(".");
    const decipher = crypto.createDecipheriv("aes-256-gcm", k, Buffer.from(iv, "base64"));
    decipher.setAuthTag(Buffer.from(tag, "base64"));
    return Buffer.concat([decipher.update(Buffer.from(ciphertext, "base64")), decipher.final()]).toString("utf8");
  } catch {
    return "[encrypted - unreadable]";
  }
}
