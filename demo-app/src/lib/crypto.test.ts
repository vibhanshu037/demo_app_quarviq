import { describe, expect, it } from "vitest";

// Must be set before lib/crypto (and its env import) is first evaluated.
process.env.DATA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
const { encryptSecret, decryptSecret } = await import("@/lib/crypto");

describe("form-data at-rest encryption", () => {
  it("round-trips a value through AES-256-GCM", () => {
    const encrypted = encryptSecret("Vibhanshu");
    expect(encrypted).toMatch(/^enc:v1:/);
    expect(encrypted).not.toContain("Vibhanshu");
    expect(decryptSecret(encrypted)).toBe("Vibhanshu");
  });

  it("uses a fresh nonce per call", () => {
    expect(encryptSecret("9876543210")).not.toBe(encryptSecret("9876543210"));
  });

  it("passes legacy plaintext through unchanged", () => {
    expect(decryptSecret("Roma's Cafe")).toBe("Roma's Cafe");
  });

  it("refuses tampered ciphertext instead of leaking", () => {
    const encrypted = encryptSecret("secret");
    const [prefix, iv, tag, ct] = ["enc:v1:", ...encrypted.slice(7).split(".")];
    const bytes = Buffer.from(ct, "base64");
    bytes[0] ^= 1;
    expect(decryptSecret(`${prefix}${iv}.${tag}.${bytes.toString("base64")}`)).toBe("[encrypted - unreadable]");
  });
});
