import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Warm, appetizing world: deep charcoal-green ground, amber accent, editorial serif headings.
export const restaurant: DemoPreset = {
  category: "restaurant",
  theme: { bg: "#16130f", surface: "#201c16", ink: "#f4efe6", muted: "#b7ac9b", accent: "#e0913a", accentInk: "#1a1207", line: "#332c22" },
  image: "/demo/fallbacks/restaurant.webp",
  heroTitle: (b) => `A table worth crossing ${place(b)} for.`,
  heroSub: (b) => `${b.name} · ${b.category} in ${place(b)}`,
  intro: {
    heading: (b) => `${b.name}, made memorable.`,
    body: (b) => `Good plates, warm light and a room that fills up for the right reasons. Discover ${b.name}, a local ${b.category} in ${b.city || place(b)} with a menu made for returning to.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
