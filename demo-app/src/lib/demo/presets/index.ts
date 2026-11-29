import type { Category } from "@/lib/businesses";
import type { DemoPreset } from "../types";
import { cafe } from "./cafe";
import { clinic } from "./clinic";
import { club } from "./club";
import { gym } from "./gym";
import { hotel } from "./hotel";
import { other } from "./other";
import { restaurant } from "./restaurant";
import { salon } from "./salon";
import { spa } from "./spa";

// Registry: add a new business type by dropping in one preset module and mapping it here.
export const DEMO_PRESETS: Record<Category, DemoPreset> = {
  restaurant, hotel, cafe, salon, spa, club, gym, clinic, other,
};

export function presetFor(category: string): DemoPreset {
  return DEMO_PRESETS[category as Category] ?? DEMO_PRESETS.other;
}
