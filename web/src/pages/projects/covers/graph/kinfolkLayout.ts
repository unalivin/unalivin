import type { Easing, Transition } from "motion/react";
import { sceneDriver } from "@utils/sceneClock";

export const CYCLE = 6;
export const VIEW_W = 1600;
export const VIEW_H = 1000;
const NON_SCALING = "non-scaling-stroke";
export const WHITE_14 = "rgba(255,255,255,0.14)";
export const WHITE_22 = "rgba(255,255,255,0.22)";
export const WHITE_55 = "rgba(255,255,255,0.55)";

export const secs = (...stamps: number[]): number[] =>
   stamps.map((s) => s / CYCLE);

export const loop = (...stamps: number[]): Transition => {
   const times = secs(...stamps);
   const ease: Easing[] = times.slice(1).map(() => "easeInOut");
   return {
      duration: CYCLE,
      repeat: Infinity,
      driver: sceneDriver,
      times,
      ease,
   };
};

export const hairline = (stroke: string) => ({
   fill: "none",
   stroke,
   strokeWidth: 1,
   vectorEffect: NON_SCALING,
});

export const CARD_W = 240;
export const CARD_H = 114;
export const HALF_W = CARD_W / 2;
export const HALF_H = CARD_H / 2;
export const CARD_RX = 18;
export const ROWS = [220, 480, 740];
export const RAIL_HALF = 91;
export const ELBOW = 22;

export type Point = readonly [number, number];

export interface Family {
   partners: readonly [Point, Point];
   union: Point;
   barY: number;
   children: readonly [Point, Point];
}

export const TREE_A: Family = {
   partners: [
      [260, ROWS[0]],
      [560, ROWS[0]],
   ],
   union: [410, ROWS[0]],
   barY: 350,
   children: [
      [270, ROWS[1]],
      [550, ROWS[1]],
   ],
};
export const TREE_B: Family = {
   partners: [
      [1050, ROWS[1]],
      [1340, ROWS[1]],
   ],
   union: [1195, ROWS[1]],
   barY: 610,
   children: [
      [1060, ROWS[2]],
      [1330, ROWS[2]],
   ],
};
export const SHARED_A = TREE_A.children[1];
export const SHARED_B = TREE_B.partners[0];

export const FUSE_X = 800;
export const SHEET = 16;
export const SHIFT_A = FUSE_X - SHARED_A[0] + SHEET;
export const SHIFT_B = FUSE_X - SHARED_B[0];

const LINK_A: Point = [SHARED_A[0] + HALF_W, ROWS[1]];
const LINK_B: Point = [SHARED_B[0] - HALF_W, ROWS[1]];
const ARC_Y = 410;
const CTRL_A = 757;
const CTRL_B = 843;
export const LINK = `M${LINK_A[0]} ${LINK_A[1]} C${CTRL_A} ${ARC_Y} ${CTRL_B} ${ARC_Y} ${LINK_B[0]} ${LINK_B[1]}`;
export const CONSENT = `M${LINK_B[0]} ${LINK_B[1]} C${CTRL_B} ${ARC_Y} ${CTRL_A} ${ARC_Y} ${LINK_A[0]} ${LINK_A[1]}`;

export const ARC: Point[] = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => {
   const u = 1 - t;
   const x =
      u ** 3 * LINK_A[0] +
      3 * u * u * t * CTRL_A +
      3 * u * t * t * CTRL_B +
      t ** 3 * LINK_B[0];
   const y = (u ** 3 + t ** 3) * ROWS[1] + 3 * u * t * ARC_Y;
   return [x, y] as const;
});

export const PROPOSE_FROM = 0.35;
export const PROPOSE_TO = 1.15;
export const CONSENT_AT = 1.3;
export const FUSE_FROM = 2.2;
export const FUSE_TO = 3.1;
export const UNLINK_FROM = 4.7;
const UNLINK_TO = 5.6;

export const FUSE = loop(0, FUSE_FROM, FUSE_TO, UNLINK_FROM, UNLINK_TO, CYCLE);
