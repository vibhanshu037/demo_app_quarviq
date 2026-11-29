import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Trustworthy healthcare: clean deep-slate ground, calm medical teal accent.
export const clinic: DemoPreset = {
  category: "clinic",
  theme: { bg: "#0f1417", surface: "#171f23", ink: "#edf3f5", muted: "#a2b2b8", accent: "#4fb3a5", accentInk: "#04120f", line: "#233036" },
  image: "/demo/fallbacks/clinic.webp",
  heroTitle: (b) => `Care close to home in ${place(b)}.`,
  heroSub: (b) => `${b.name} · clinic in ${place(b)}`,
  intro: {
    heading: () => `Approachable care, with time for every question.`,
    body: (b) => `${b.name} is a ${place(b)} clinic focused on clear answers, steady follow-through and healthcare that treats you like a neighbour, not a number.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
