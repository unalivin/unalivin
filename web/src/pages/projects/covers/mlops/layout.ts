import type { Point } from "../infra/tokens";

export const CYCLE = 6;

const TOP = 28;
const BOTTOM = 76;

export const S3: Point = [19, TOP];
export const TRAIN_X = 44;
export const TRAIN_ROWS = [TOP - 14, TOP, TOP + 14];
export const ENSEMBLE: Point = [74, TOP];
export const GATE: Point = [104, TOP];
export const REGISTRY: Point = [134, TOP];
export const ENDPOINT: Point = [134, BOTTOM];
export const MONITOR: Point = [94, BOTTOM];
export const ALARM: Point = [52, BOTTOM];

export const trainer = (y: number): Point => [TRAIN_X, y];
