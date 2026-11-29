import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Bright neighbourhood third-place: warm paper-dark ground, fresh green accent.
export const cafe: DemoPreset = {
  category: "cafe",
  theme: { bg: "#14120e", surface: "#1e1b15", ink: "#f5f1e8", muted: "#b5ab98", accent: "#7fb069", accentInk: "#0e1509", line: "#2e2a20" },
  image: "/demo/fallbacks/cafe.webp",
  heroTitle: (b) => `Your everyday corner in ${place(b)}.`,
  heroSub: (b) => `${b.name} · cafe in ${place(b)}`,
  intro: {
    heading: () => `Coffee first. Everything else after.`,
    body: (b) => `${b.name} is the ${place(b)} table for slow mornings, laptop afternoons and conversations that run long - with comfort food and coffee worth returning for.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
