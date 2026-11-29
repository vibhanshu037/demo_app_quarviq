import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Restorative spa: deep teal ground, soft sage accent, generous whitespace feel.
export const spa: DemoPreset = {
  category: "spa",
  theme: { bg: "#0e1615", surface: "#16211f", ink: "#edf4f1", muted: "#a3b4ae", accent: "#8fbfa9", accentInk: "#0a1410", line: "#233330" },
  image: "/demo/fallbacks/spa.webp",
  heroTitle: () => `Exhale. You have arrived.`,
  heroSub: (b) => `${b.name} · spa in ${place(b)}`,
  intro: {
    heading: () => `Restorative rituals in the middle of the city.`,
    body: (b) => `${b.name} is a ${place(b)} retreat of quiet rooms, warm hands and unhurried care - the hour of the week that belongs entirely to you.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
