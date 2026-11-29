import { describe, expect, it } from "vitest";
import { getClaimWhatsAppLink } from "./claim";

describe("claim WhatsApp link", () => {
  it("stays ASCII-only so no client mangles it", () => {
    const link = getClaimWhatsAppLink({ name: "THE GYM Fitness Club", key: "X7VZ8WMKNS", category: "gym" }, ["Get more members"], "919000000000");
     
    expect(link).toMatch(/^[\x00-\x7F]+$/);
    expect(link).not.toContain(String.fromCharCode(0xfffd));
  });

  it("formats the message with bold, blank lines and bullets", () => {
    const link = getClaimWhatsAppLink({ name: "THE GYM Fitness Club", key: "X7VZ8WMKNS", category: "gym" }, ["Get more members", "WhatsApp automation"], "919000000000");
    const text = decodeURIComponent(link.split("text=")[1]);
    expect(text).toContain("*Quarviq Team*");
    expect(text).toContain("*THE GYM Fitness Club*");
    expect(text).toContain("\n\nI'd like to talk about:\n- Get more members\n- WhatsApp automation");
  });
});
