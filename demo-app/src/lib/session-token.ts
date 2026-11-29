import { env } from "./env";

export const cookieName = "localloop_session";
const encoder = new TextEncoder();
function encode(value: string) {
  return btoa(value).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
function decode(value: string) {
  return atob(value.replaceAll("-", "+").replaceAll("_", "/"));
}
async function signature(value: string) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(env.AUTH_SECRET ?? "development-secret"), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  const result = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return encode(String.fromCharCode(...new Uint8Array(result)));
}
export async function createSessionToken(email: string) {
  const payload = encode(JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 * 12 }));
  return `${payload}.${await signature(payload)}`;
}
export async function verifySessionToken(value?: string) {
  if (!value) return false;
  const [payload, provided] = value.split(".");
  if (!payload || !provided || provided !== await signature(payload)) return false;
  try { return (JSON.parse(decode(payload)) as { exp?: number }).exp! > Date.now(); } catch { return false; }
}

export async function getSessionEmail(value?: string): Promise<string | null> {
  if (!value) return null;
  const [payload, provided] = value.split(".");
  if (!payload || !provided || provided !== await signature(payload)) return null;
  try {
    const data = JSON.parse(decode(payload)) as { exp?: number; email?: string };
    return data.exp && data.exp > Date.now() && data.email ? data.email : null;
  } catch { return null; }
}
