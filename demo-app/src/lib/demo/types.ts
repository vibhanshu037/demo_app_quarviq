import type { Business, Category } from "@/lib/businesses";

export type DemoTheme = {
  bg: string;        // page background
  surface: string;   // card/section background
  ink: string;       // primary text
  muted: string;     // secondary text
  accent: string;    // call-to-action / highlight
  accentInk: string; // text on accent
  line: string;      // hairline borders
};

export type DemoHighlight = {
  icon: "star" | "clock" | "pin";
  label: string;
  value: (business: Business) => string;
  note: (business: Business) => string;
  /** Hide the card entirely when this returns false (e.g. no real hours data). */
  when?: (business: Business) => boolean;
};

export type DemoPreset = {
  category: Category;
  theme: DemoTheme;
  image: string; // fallback hero image when the lead has no photo of its own
  heroTitle: (business: Business) => string;
  heroSub: (business: Business) => string;
  intro: { heading: (business: Business) => string; body: (business: Business) => string };
  highlights: DemoHighlight[];
};

// Shared helpers so preset modules stay small and consistent.
export const place = (business: Business) => business.area || business.city || "the neighbourhood";
export const ratingValue = (business: Business) => (business.rating ? `${business.rating.toFixed(1)} ★` : "Rated on Google");
export const ratingNote = (business: Business) => `${business.userRatingCount ?? 0} Google ratings`;

// Today's opening hours when we have them; the card is hidden otherwise (when: below).
export const hoursValue = (business: Business) => {
  const day = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const today = business.hours?.find((entry) => entry.startsWith(day)) ?? business.hours?.[0];
  return today?.split(":").slice(1).join(":").trim() || "Open today";
};
export const hoursNote = () => "Today's opening hours";
export const locationValue = (business: Business) => business.city || "Local";
export const locationNote = (business: Business) => business.address || place(business);

export const RATING_HIGHLIGHT: DemoHighlight = { icon: "star", label: "Rating", value: ratingValue, note: ratingNote, when: (business) => Boolean(business.rating) };
export const HOURS_HIGHLIGHT: DemoHighlight = { icon: "clock", label: "Hours", value: hoursValue, note: hoursNote, when: (business) => Boolean(business.hours?.length) };
export const LOCATION_HIGHLIGHT: DemoHighlight = { icon: "pin", label: "Find us", value: locationValue, note: locationNote };
