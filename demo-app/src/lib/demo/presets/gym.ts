import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Training floor: graphite ground, energetic lime accent, condensed uppercase feel.
export const gym: DemoPreset = {
  category: "gym",
  theme: { bg: "#101210", surface: "#191d19", ink: "#eef2ec", muted: "#a5b0a4", accent: "#b6e044", accentInk: "#101503", line: "#262c25" },
  image: "/demo/fallbacks/gym.webp",
  heroTitle: (b) => `Stronger starts in ${place(b)}.`,
  heroSub: (b) => `${b.name} · gym & fitness in ${place(b)}`,
  intro: {
    heading: () => `Coaching, community, and a clear path forward.`,
    body: (b) => `${b.name} is a ${place(b)} training floor for every level - real coaching, serious equipment, and a community that makes showing up easier.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
