import type { CSSProperties } from "react";
import type { Easing, Transition } from "motion/react";
import { easeInOut } from "motion/react";
import { MONO_FONT } from "@/constants/theme";
import { BASE_GRADIENT, smoothstep } from "../kit/sceneTokens";
import { sceneDriver } from "@utils/sceneClock";

export interface PanelProps {
   tint: string;
}

export interface Pt {
   x: number;
   y: number;
}

const VIEW_W = 160;
const VIEW_H = 100;
export const VIEWBOX = `0 0 ${VIEW_W} ${VIEW_H}`;

export const WHITE_03 = "rgba(255,255,255,0.03)";
export const WHITE_05 = "rgba(255,255,255,0.05)";
export const WHITE_06 = "rgba(255,255,255,0.06)";
export const WHITE_08 = "rgba(255,255,255,0.08)";
export const WHITE_10 = "rgba(255,255,255,0.10)";
export const WHITE_14 = "rgba(255,255,255,0.14)";
export const WHITE_18 = "rgba(255,255,255,0.18)";
export const WHITE_22 = "rgba(255,255,255,0.22)";
export const WHITE_28 = "rgba(255,255,255,0.28)";
export const WHITE_40 = "rgba(255,255,255,0.40)";
export const WHITE_60 = "rgba(255,255,255,0.60)";

const HAIRLINE = `1px solid ${WHITE_10}`;
export const BORDER_BOX = "border-box";
export const CLEAR = "transparent";
export const CENTER_Y = "translateY(-50%)";
export const CENTER_XY = "translate(-50%, -50%)";

export const ROOT: CSSProperties = {
   position: "absolute",
   inset: 0,
   overflow: "hidden",
   background: BASE_GRADIENT,
};

export const FILL: CSSProperties = { position: "absolute", inset: 0 };

const PANEL: CSSProperties = {
   position: "absolute",
   boxSizing: BORDER_BOX,
   border: HAIRLINE,
   borderRadius: 8,
   background: WHITE_03,
};

export const LABEL: CSSProperties = {
   position: "absolute",
   fontFamily: MONO_FONT,
   fontSize: 8,
   fontWeight: 700,
   letterSpacing: 0.8,
   lineHeight: 1,
   textTransform: "uppercase",
   whiteSpace: "nowrap",
   color: WHITE_40,
};

export const LABEL_ABOVE: CSSProperties = { ...LABEL, left: 1, top: -13 };

export const span = (
   left: number,
   right: number,
   y: number,
   rowCentre?: number,
): CSSProperties => ({
   ...PANEL,
   left: `${left}%`,
   right: `${100 - right}%`,
   top: `${y}%`,
   transform:
      rowCentre === undefined ? CENTER_Y : `translateY(-${rowCentre}px)`,
});

export const centredAt = (p: Pt): CSSProperties => ({
   position: "absolute",
   left: `${p.x}%`,
   top: `${p.y}%`,
   transform: CENTER_XY,
});

export const bar = (
   width: string | number,
   background: string,
   height = 4,
): CSSProperties => ({
   display: "block",
   width,
   height,
   borderRadius: height,
   background,
   flexShrink: 0,
});

export const disc = (size: number, background: string): CSSProperties => ({
   display: "block",
   width: size,
   height: size,
   borderRadius: "50%",
   background,
   flexShrink: 0,
});

export const avatar = (tint: string, size = 9): CSSProperties => ({
   ...disc(size, `${tint}26`),
   boxSizing: BORDER_BOX,
   border: `1px solid ${tint}80`,
});

const vx = (x: number) => Math.round(x * (VIEW_W / 100) * 100) / 100;

export const hCurve = (a: Pt, b: Pt): string => {
   const third = (b.x - a.x) / 3;
   return `M ${vx(a.x)} ${a.y} C ${vx(a.x + third)} ${a.y} ${vx(b.x - third)} ${b.y} ${vx(b.x)} ${b.y}`;
};

export const vCurve = (a: Pt, b: Pt): string => {
   const third = (b.y - a.y) / 3;
   return `M ${vx(a.x)} ${a.y} C ${vx(a.x)} ${a.y + third} ${vx(b.x)} ${b.y - third} ${vx(b.x)} ${b.y}`;
};

export type Axis = "h" | "v";

const ARC_SAMPLES = 48;

const arcToT = (a: Pt, b: Pt, axis: Axis): ((s: number) => number) => {
   const runX = vx(b.x) - vx(a.x);
   const runY = b.y - a.y;
   const at = (t: number): [number, number] =>
      axis === "h"
         ? [runX * t, runY * smoothstep(t)]
         : [runX * smoothstep(t), runY * t];
   const lengths = [0];
   let [px, py] = at(0);
   for (let i = 1; i <= ARC_SAMPLES; i++) {
      const [x, y] = at(i / ARC_SAMPLES);
      lengths.push(lengths[i - 1] + Math.hypot(x - px, y - py));
      [px, py] = [x, y];
   }
   const total = lengths[ARC_SAMPLES];
   if (total === 0) return (s) => s;
   return (s) => {
      const target = s * total;
      let k = 1;
      while (k < ARC_SAMPLES && lengths[k] < target) k++;
      const segment = lengths[k] - lengths[k - 1];
      const frac = segment === 0 ? 0 : (target - lengths[k - 1]) / segment;
      return (k - 1 + frac) / ARC_SAMPLES;
   };
};

export const EASE: Easing = "easeInOut";

export const hopEases = (
   a: Pt,
   b: Pt,
   axis: Axis,
): { along: Easing; across: Easing } => {
   const toT = arcToT(a, b, axis);
   return {
      along: (u: number) => toT(easeInOut(u)),
      across: (u: number) => smoothstep(toT(easeInOut(u))),
   };
};

export const loop = (
   duration: number,
   times: number[],
   eases?: Easing[],
): Transition => ({
   duration,
   repeat: Infinity,
   driver: sceneDriver,
   times,
   ease: eases ?? times.slice(1).map(() => EASE),
});
