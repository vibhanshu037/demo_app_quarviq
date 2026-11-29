import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Quiet luxury: deep forest ground, brass accent, serif display.
export const hotel: DemoPreset = {
  category: "hotel",
  theme: { bg: "#101713", surface: "#18211b", ink: "#eef3ee", muted: "#a8b5ab", accent: "#c8a46a", accentInk: "#171005", line: "#26332a" },
  image: "/demo/fallbacks/hotel.webp",
  heroTitle: (b) => `Rest, arranged with care in ${place(b)}.`,
  heroSub: (b) => `${b.name} · stay in ${place(b)}`,
  intro: {
    heading: () => `Arrive as a guest, leave as a regular.`,
    body: (b) => `${b.name} is a ${place(b)} stay built around quiet rooms, thoughtful service and the small details that make a trip feel considered.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
