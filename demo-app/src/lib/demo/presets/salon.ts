import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Considered beauty studio: soft plum-dark ground, rose-gold accent.
export const salon: DemoPreset = {
  category: "salon",
  theme: { bg: "#16111a", surface: "#201826", ink: "#f6eef7", muted: "#bda9bd", accent: "#d98e73", accentInk: "#1d0d06", line: "#33243a" },
  image: "/demo/fallbacks/salon.webp",
  heroTitle: () => `Your best self, considered.`,
  heroSub: (b) => `${b.name} · salon in ${place(b)}`,
  intro: {
    heading: () => `A calm hour that changes the whole week.`,
    body: (b) => `${b.name} is a ${place(b)} beauty studio for cuts, colour and the small everyday luxuries - unhurried, precise, and built around you.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
