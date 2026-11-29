import { describe, expect, it } from "vitest";
import { ALL_CATEGORY_CONFIGS, getCategoryConfig, whyCardCopy } from "./categoryConfig";

describe("categoryConfig", () => {
  it("gives every category at least 5 chips and a non-empty tagline", () => {
    for (const [category, config] of Object.entries(ALL_CATEGORY_CONFIGS)) {
      expect(config.chips.length, `${category} chips`).toBeGreaterThanOrEqual(5);
      expect(config.tagline.trim().length, `${category} tagline`).toBeGreaterThan(0);
      expect(config.audienceNoun.trim().length, `${category} audienceNoun`).toBeGreaterThan(0);
      expect(config.chips, `${category} chips must not include the automatic one`).not.toContain("Something else");
    }
  });

  it("gives every category (including other) a non-empty actionPhrase and workNoun", () => {
    const categories = [...Object.keys(ALL_CATEGORY_CONFIGS), "unknown-thing"];
    for (const category of categories) {
      const config = getCategoryConfig(category);
      expect(config.actionPhrase.trim().length, `${category} actionPhrase`).toBeGreaterThan(0);
      expect(config.workNoun.trim().length, `${category} workNoun`).toBeGreaterThan(0);
    }
  });

  it("builds card copy without placeholders, braces or undefined for every category", () => {
    const business = { name: "Sample Business", area: "Indiranagar", city: "Bengaluru" };
    for (const category of [...Object.keys(ALL_CATEGORY_CONFIGS), "", "bakery", undefined]) {
      const config = getCategoryConfig(category);
      const copy = whyCardCopy(config, business);
      for (const text of Object.values(copy)) {
        expect(text).not.toContain("undefined");
        expect(text).not.toContain("{");
        expect(text).not.toContain("}");
        expect(text.trim().length).toBeGreaterThan(20);
      }
    }
    // searchTerm present -> quoted search phrasing with curly quotes
    expect(whyCardCopy(getCategoryConfig("cafe"), business).found).toContain("“cafe in Indiranagar”");
    // empty searchTerm (other/unknown) -> generic phrasing, no dangling quotes
    const generic = whyCardCopy(getCategoryConfig("other"), business).found;
    expect(generic).toContain("a clear place to learn about you");
    expect(generic).not.toContain("“");
    // missing area falls back to city, then to a neutral phrase
    expect(whyCardCopy(getCategoryConfig("gym"), { name: "X", city: "Pune" }).found).toContain("gym in Pune");
    expect(whyCardCopy(getCategoryConfig("gym"), { name: "X" }).found).toContain("gym in the area");
  });

  it("normalizes case and whitespace", () => {
    expect(getCategoryConfig("  CAFE ").label).toBe("cafe");
    expect(getCategoryConfig("Gym").audienceNoun).toBe("members");
  });

  it("falls back to the other/business config for unknown or missing categories", () => {
    for (const input of [undefined, "", "  ", "bakery"]) {
      const config = getCategoryConfig(input);
      expect(config.label).toBe("business");
      expect(config.searchTerm).toBe("");
      expect(config.chips.length).toBeGreaterThanOrEqual(5);
      expect(config.tagline).not.toMatch(/coffee|cafe|guests/i);
    }
  });

  it("keeps clinic copy free of health-outcome promises", () => {
    const clinic = getCategoryConfig("clinic");
    const copy = [clinic.tagline, clinic.actionPhrase, clinic.workNoun, ...clinic.chips].join(" ").toLowerCase();
    for (const banned of ["cure", "treat better", "health results", "diagnosis", "medical claims", "healthier outcomes"]) {
      expect(copy).not.toContain(banned);
    }
  });
});
