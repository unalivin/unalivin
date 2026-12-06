import type { Box } from "../kit/sceneTokens";

export const WIP_ORANGE = "#e0813a";

export const LANE_Y = 54;
export const LANE_FROM = 30;
export const LANE_TO = 244;

export const SOURCE_SLOTS: readonly Box[] = [
   [8, 20, 44, 20],
   [8, 44, 44, 20],
   [8, 68, 44, 20],
];

export const PARSE: Box = [64, 20, 48, 68];
export const PROTECT: Box = [124, 20, 48, 68];
export const STORE: Box = [184, 20, 48, 68];
export const DETECT: Box = [244, 20, 68, 68];

export const ALERT: Box = [8, 112, 96, 44];
export const CASE: Box = [114, 112, 96, 44];
export const AUDIT: Box = [220, 112, 92, 44];

export const SERVICE: Box = [8, 166, 304, 9];
export const FRONT_ENDS: readonly Box[] = [
   [84, 180, 44, 14],
   [138, 180, 44, 14],
   [192, 180, 44, 14],
];

export const BUS_Y = 100;
export const DETECT_DROP_X = 278;
export const ALERT_DROP_X = 56;
export const CASE_DROP_X = 162;
export const AUDIT_DROP_X = 266;

export const centerX = ([x, , w]: Box) => x + w / 2;
export const centerY = ([, y, , h]: Box) => y + h / 2;
export const rightOf = ([x, , w]: Box) => x + w;
export const bottomOf = ([, y, , h]: Box) => y + h;

export const TICK_XS = [256, 266, 276, 286, 296] as const;
export const HASH_XS = [226, 247, 268, 289] as const;
export const CASE_ROWS = [122, 134, 146] as const;
