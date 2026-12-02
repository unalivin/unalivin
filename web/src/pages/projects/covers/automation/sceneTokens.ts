import type { CSSProperties } from "react";
import type { Easing, Transition } from "motion/react";
import { MONO_FONT } from "@/constants/theme";
import { pct } from "../kit/sceneTokens";
import { sceneDriver } from "@utils/sceneClock";

export const CYCLE = 6;
const VIEW_W = 1600;
const VIEW_H = 1000;
export const VIEW_BOX = `0 0 ${VIEW_W} ${VIEW_H}`;
export const NON_SCALING = "non-scaling-stroke";

export const secs = (...stamps: number[]): number[] =>
   stamps.map((s) => s / CYCLE);

const perSegment = (times: number[], ease: Easing = "easeInOut"): Easing[] =>
   times.slice(1).map(() => ease);

export const loop = (...stamps: number[]): Transition => {
   const times = secs(...stamps);
   return {
      duration: CYCLE,
      repeat: Infinity,
      driver: sceneDriver,
      times,
      ease: perSegment(times),
   };
};

export const xPct = (x: number): string => pct(x, VIEW_W);
export const yPct = (y: number): string => pct(y, VIEW_H);

export type Point = readonly [number, number];

export const curve = ([x0, y0]: Point, [x1, y1]: Point): string => {
   const mx = (x0 + x1) / 2;
   return `M${x0} ${y0} C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
};

export const curvePoints = (
   [x0, y0]: Point,
   [x1, y1]: Point,
   steps = 6,
): Point[] =>
   Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const u = 1 - t;
      const mx = (x0 + x1) / 2;
      const x = u ** 3 * x0 + 3 * u * t * mx + t ** 3 * x1;
      const y = (u ** 3 + 3 * u * u * t) * y0 + (3 * u * t * t + t ** 3) * y1;
      return [x, y] as const;
   });

export const vcurve = ([x0, y0]: Point, [x1, y1]: Point): string => {
   const my = (y0 + y1) / 2;
   return `M${x0} ${y0} C${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
};

export const vcurvePoints = (from: Point, to: Point, steps = 6): Point[] =>
   curvePoints([from[1], from[0]], [to[1], to[0]], steps).map(
      ([y, x]) => [x, y] as const,
   );

export const travelStamps = (
   points: readonly Point[],
   from: number,
   to: number,
): number[] => {
   const run = points.map((p, i) => {
      const prev = points[Math.max(0, i - 1)];
      return Math.hypot(p[0] - prev[0], p[1] - prev[1]);
   });
   const total = run.reduce((sum, d) => sum + d, 0) || 1;
   let walked = 0;
   return run.map((d) => {
      walked += d;
      return from + ((to - from) * walked) / total;
   });
};

export const WHITE_03 = "rgba(255,255,255,0.03)";
export const WHITE_05 = "rgba(255,255,255,0.05)";
export const WHITE_07 = "rgba(255,255,255,0.07)";
export const WHITE_10 = "rgba(255,255,255,0.10)";
export const WHITE_14 = "rgba(255,255,255,0.14)";
export const WHITE_22 = "rgba(255,255,255,0.22)";
export const WHITE_35 = "rgba(255,255,255,0.35)";
export const WHITE_55 = "rgba(255,255,255,0.55)";
export const PANEL_RX = 30;

export const QUERY = { x: 136, y: 300, w: 300, h: 280 };
export const QUERY_OUT: Point = [QUERY.x + QUERY.w, QUERY.y + QUERY.h / 2];
export const SEND_AT = 1;
export const LAND_AT = 1.6;
export const SEND_STAGGER = 0.15;

export interface PipelineProps {
   tint: string;
}

export const labelText = (color: string): CSSProperties => ({
   fontFamily: MONO_FONT,
   fontSize: 8.5,
   fontWeight: 600,
   lineHeight: 1,
   letterSpacing: "0.14em",
   textTransform: "uppercase",
   whiteSpace: "nowrap",
   color,
});
