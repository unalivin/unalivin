import { clock, line, ride, route, shown } from "../kit/sceneTokens";
import type { Keys, Loop } from "../kit/sceneTokens";
import {
   ALERT,
   ALERT_DROP_X,
   AUDIT,
   BUS_Y,
   CASE,
   DETECT,
   DETECT_DROP_X,
   LANE_FROM,
   LANE_TO,
   LANE_Y,
   TICK_XS,
   bottomOf,
   rightOf,
} from "./layout";

export const GONE = 0.94;

export const beat = clock(12);

const laneAt = (x: number) => (x - LANE_FROM) / (LANE_TO - LANE_FROM);

const LANE = route(line([LANE_FROM, LANE_Y], [LANE_TO, LANE_Y]));

export const LINE_PACKET = beat(
   ride(LANE, [
      [0.03, 0],
      [0.08, laneAt(88)],
      [0.15, laneAt(88)],
      [0.2, laneAt(148)],
      [0.3, laneAt(148)],
      [0.34, laneAt(208)],
      [0.4, laneAt(208)],
      [0.44, 1],
   ]),
);

const FIRE = route(
   line([DETECT_DROP_X, bottomOf(DETECT)], [DETECT_DROP_X, BUS_Y]),
   line([DETECT_DROP_X, BUS_Y], [ALERT_DROP_X, BUS_Y]),
   line([ALERT_DROP_X, BUS_Y], [ALERT_DROP_X, ALERT[1]]),
);

export const FIRE_PACKET = beat(
   ride(FIRE, [
      [0.63, 0],
      [0.7, 1],
   ]),
);

const ALERT_TO_CASE = route(
   line([rightOf(ALERT), ALERT[1] + 22], [CASE[0], CASE[1] + 22]),
);

const CASE_TO_AUDIT = route(
   line([rightOf(CASE), CASE[1] + 22], [AUDIT[0], AUDIT[1] + 22]),
);

export const CASE_PACKET = beat(
   ride(ALERT_TO_CASE, [
      [0.73, 0],
      [0.76, 1],
   ]),
);

export const AUDIT_PACKET = beat(
   ride(CASE_TO_AUDIT, [
      [0.79, 0],
      [0.82, 1],
   ]),
);

export const stay = (on: number): Loop => beat(shown(on, GONE, 0.02));

export const vanish = (on: number): Loop =>
   beat({
      times: [0, on, on + 0.02, GONE, GONE + 0.03, 1],
      opacity: [1, 1, 0, 0, 1, 1],
   });

export const slice = (on: number, off: number): Loop =>
   beat(shown(on, off, 0.012));

export const grow = (on: number, off: number): Loop =>
   beat({
      times: [0, on, off, GONE - 0.03, GONE, 1],
      scaleX: [0, 0, 1, 1, 1, 0],
      opacity: [1, 1, 1, 1, 0, 0],
      ease: "linear",
   });

export const lift = (on: number, off: number, dy: number): Loop =>
   beat({
      times: [0, on, off, GONE, 1],
      y: [0, 0, dy, dy, 0],
      ease: "easeInOut",
   });

export const blink = (period: number, phase: number): Loop => ({
   duration: period,
   times: [0, phase, phase + 0.12, phase + 0.3, 1],
   opacity: [0.25, 0.25, 1, 0.25, 0.25],
});

const burst = (on: number, off: number, peak: number): Keys => ({
   times: [0, on, on + 0.01, off, 1],
   scale: [0.4, 0.4, 0.4, peak, peak],
   opacity: [0, 0, 0.9, 0, 0],
});

export const FIRE_RING = beat(burst(0.62, 0.74, 2.6));
export const STORE_RING = beat(burst(0.34, 0.42, 2));

export const FIRE_FLASH = beat({
   times: [0, 0.62, 0.64, 0.8, 1],
   opacity: [0, 0, 1, 0, 0],
});

export const TICK_ON = [0.46, 0.5, 0.54, 0.58, 0.62] as const;

export const TICKS = TICK_XS.map((x, i) => ({ x, loop: stay(TICK_ON[i]) }));

export const COUNTERS = TICK_ON.map((on, i) =>
   i === TICK_ON.length - 1 ? stay(on) : slice(on, TICK_ON[i + 1]),
);

export const HASH_ON = [0.7, 0.76, 0.82, 0.88] as const;
export const CASE_ON = [0.74, 0.78, 0.82] as const;
export const FRONT_END_ON = [0.72, 0.8, 0.88] as const;
export const STORE_ROWS_ON = [0.36, 0.38, 0.4] as const;
