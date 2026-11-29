// Claim-flow configuration. NEXT_PUBLIC_* values are inlined at build time,
// so set them in .env before `next build` / starting the demo server.
export const QUARVIQ_WHATSAPP = (process.env.NEXT_PUBLIC_QUARVIQ_WHATSAPP ?? "").replace(/\D/g, "");
export const QUARVIQ_PHONE = process.env.NEXT_PUBLIC_QUARVIQ_PHONE ?? "";
export const QUARVIQ_PORTFOLIO_URL = process.env.NEXT_PUBLIC_QUARVIQ_PORTFOLIO_URL ?? "";
export const DEMO_DAYS = process.env.NEXT_PUBLIC_DEMO_DAYS || "7";

/**
 * wa.me link to Quarviq with the conversation message prefilled (spec copy, verbatim).
 * `goals` are the chips the owner selected on the sample page; empty -> "growing my business".
 * `fallbackDigits` lets the server supply AGENCY_PHONE when the public var is unset.
 */
export function getClaimWhatsAppLink(business: { name: string; key: string; category?: string }, goals?: string[], fallbackDigits = "") {
  const digits = QUARVIQ_WHATSAPP || fallbackDigits;
  // ASCII-only + WhatsApp markup: emoji get mangled by wa.me URL handlers on some
  // clients, so structure comes from *bold*, blank lines and bullet lines instead.
  const about = (goals?.length ? goals : ["growing my business"]).map((goal) => `- ${goal}`).join("\n");
  const ref = `${business.category ? `${business.category}, ` : ""}ref ${business.key}`;
  const text = `Hi *Quarviq Team*!\n\nI'm from *${business.name}* (${ref}).\nI saw the sample website you made.\n\nI'd like to talk about:\n${about}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Client/server shared validation: 10-digit Indian mobile, optional +91/0 prefix. */
export function validIndianMobile(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const local = digits.startsWith("91") && digits.length === 12 ? digits.slice(2) : digits.startsWith("0") ? digits.slice(1) : digits;
  return /^[6-9]\d{9}$/.test(local);
}

/** Strict callback-form rules, shared by the UI (input masking + submit) and the API (zod). */
export const NAME_PATTERN = /^[A-Za-z][A-Za-z ]{2,29}$/;
export const PHONE_PATTERN = /^\d{10}$/;
export const sanitizeNameInput = (value: string) => value.replace(/[^A-Za-z ]/g, "").slice(0, 30);
export const sanitizePhoneInput = (value: string) => value.replace(/\D/g, "").slice(0, 10);
