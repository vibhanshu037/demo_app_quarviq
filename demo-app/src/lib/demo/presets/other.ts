import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Neutral fallback: graphite ground, signature green accent matching the studio brand.
export const other: DemoPreset = {
  category: "other",
  theme: { bg: "#111312", surface: "#1a1d1b", ink: "#eff3f0", muted: "#a7b1ab", accent: "#54b98a", accentInk: "#06120b", line: "#252b28" },
  image: "/demo/fallbacks/other.webp",
  heroTitle: (b) => `${b.name}, easy to find and hard to forget.`,
  heroSub: (b) => `${b.name} · ${place(b)}`,
  intro: {
    heading: () => `A local favourite, properly introduced.`,
    body: (b) => `Discover ${b.name}, a local business in ${b.city || place(b)} with a thoughtful experience for every customer - and now a website to match.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
