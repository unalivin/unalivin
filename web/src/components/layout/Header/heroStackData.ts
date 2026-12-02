import type { MotionValue } from "motion/react";
import type { SkillIcon } from "@utils/skillIcons";
import { getSkillIcon } from "@utils/skillIcons";
import { getHeroStack } from "@data/skills";

export interface HeroStackSlot {
   x: number;
   y: number;
   depth: number;
   period: number;
   speed: number;
}

export const HERO_STACK_SLOTS: readonly HeroStackSlot[] = [
   { x: 8, y: 12, depth: 6, period: 11, speed: 0.22 },
   { x: 92, y: 12, depth: 5, period: 12, speed: 0.18 },
   { x: 21, y: 14, depth: 9, period: 13, speed: 0.3 },
   { x: 79, y: 14, depth: 8, period: 10, speed: 0.26 },
   { x: 14, y: 86, depth: 7, period: 14, speed: 0.24 },
   { x: 90, y: 92, depth: 10, period: 9, speed: 0.32 },
];

export const laneSign = (slot: HeroStackSlot) => (slot.x < 50 ? -1 : 1);

export const isTopLane = (slot: HeroStackSlot) => slot.y < 50;

export const TOP_LANE_FADE = 32;

export interface FlankSlot {
   side: "left" | "right";
   edge: number;
   rest: number;
   speed: number;
   depth: number;
   period: number;
}

export const FLANK_BAND = { top: 80, bottom: 96, fade: 80 } as const;

export const END_FADE = { start: 0.95, span: 0.04 } as const;

export const FLANK_SLOTS: readonly FlankSlot[] = [
   { side: "left", edge: 16, rest: 0.14, speed: 0.46, depth: 9, period: 11 },
   { side: "right", edge: 20, rest: 0.2, speed: 0.24, depth: 5, period: 12 },
   { side: "left", edge: 24, rest: 0.28, speed: 0.3, depth: 6, period: 13 },
   { side: "right", edge: 14, rest: 0.34, speed: 0.5, depth: 10, period: 10 },
   { side: "left", edge: 14, rest: 0.42, speed: 0.2, depth: 4, period: 14 },
   { side: "right", edge: 24, rest: 0.48, speed: 0.36, depth: 7, period: 9 },
   { side: "left", edge: 20, rest: 0.56, speed: 0.4, depth: 8, period: 12.5 },
   { side: "right", edge: 16, rest: 0.62, speed: 0.22, depth: 5, period: 13.5 },
   { side: "left", edge: 12, rest: 0.7, speed: 0.34, depth: 7, period: 9.5 },
   { side: "right", edge: 22, rest: 0.76, speed: 0.44, depth: 9, period: 10.5 },
   { side: "left", edge: 22, rest: 0.84, speed: 0.26, depth: 5, period: 11.5 },
   { side: "right", edge: 12, rest: 0.87, speed: 0.32, depth: 6, period: 12.8 },
];

export interface TileSize {
   tile: number;
   glyph: number;
   radius: number;
}

export const TILE_SIZES: Record<"wide" | "compact", TileSize> = {
   wide: { tile: 44, glyph: 20, radius: 12 },
   compact: { tile: 32, glyph: 15, radius: 9 },
};

export const TILE_OPACITY = 0.85;

export const ENTER_DELAY = 1;
export const ENTER_DURATION = 0.6;
export const ENTER_RISE = 8;
export const STAGGER_STEP = 0.05;
export const STAGGER_CAP = 0.3;

const driftPose = (x: number, y: number, rotate: number) =>
   `translateX(${x}px) translateY(${y}px) rotate(${rotate}deg)`;

export const DRIFT = {
   transform: [driftPose(0, 0, 0), driftPose(5, -12, 2), driftPose(0, 0, 0)],
};
export const DRIFT_TIMES = [0, 0.5, 1];
export const DRIFT_EASE = DRIFT_TIMES.slice(1).map(() => "easeInOut" as const);
export const DRIFT_STAGGER = 0.7;

export interface HeroStackItem {
   name: string;
   Icon: SkillIcon["Icon"];
   color: string;
}

const resolved: HeroStackItem[] = [];
const seenGlyphs = new Set<HeroStackItem["Icon"]>();
for (const name of getHeroStack()) {
   const skill = getSkillIcon(name);
   if (!skill || seenGlyphs.has(skill.Icon)) continue;
   seenGlyphs.add(skill.Icon);
   resolved.push({ name, Icon: skill.Icon, color: skill.color });
}
const heroStackItems: readonly HeroStackItem[] = resolved;

export interface Placement<S> {
   item: HeroStackItem;
   slot: S;
}

export interface FieldValues {
   scrollY: MotionValue<number>;
   pointerX: MotionValue<number>;
   pointerY: MotionValue<number>;
}

export const placeItems = <S>(slots: readonly S[]): Placement<S>[] =>
   slots.flatMap((slot, index) => {
      const item = heroStackItems.at(index);
      return item ? [{ item, slot }] : [];
   });
