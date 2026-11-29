import type { DemoPreset } from "../types";
import { HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT, RATING_HIGHLIGHT, place } from "../types";

// Nightlife: near-black ground, electric violet accent, bold uppercase display.
export const club: DemoPreset = {
  category: "club",
  theme: { bg: "#0c0a12", surface: "#15111f", ink: "#f1edf8", muted: "#a89fbb", accent: "#a06bff", accentInk: "#0d0616", line: "#251d36" },
  image: "/demo/fallbacks/club.webp",
  heroTitle: () => "The night starts here.",
  heroSub: (b) => `${b.name} · club in ${place(b)}`,
  intro: {
    heading: () => `Sound up, lights down, city outside.`,
    body: (b) => `${b.name} is ${place(b)}'s late-night room - considered cocktails, a proper sound system, and a dance floor built for memorable nights.`,
  },
  highlights: [RATING_HIGHLIGHT, HOURS_HIGHLIGHT, LOCATION_HIGHLIGHT],
};
