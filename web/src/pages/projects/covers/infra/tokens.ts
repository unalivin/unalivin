import type { CSSProperties } from "react";
import { BG_PRIMARY, MONO_FONT } from "@/constants/theme";
import { pct } from "../kit/sceneTokens";
import { sceneDriver } from "@utils/sceneClock";

export interface TintProps {
   tint: string;
}

export type Point = readonly [x: number, y: number];

export const STAGE_W = 160;
export const STAGE_H = 100;
export const VIEWBOX = `0 0 ${STAGE_W} ${STAGE_H}`;

export const HAIRLINE = "rgba(255,255,255,0.10)";
export const WHITE_05 = "rgba(255,255,255,0.05)";
export const WHITE_18 = "rgba(255,255,255,0.18)";
export const WHITE_30 = "rgba(255,255,255,0.3)";
const LABEL_DIM = "rgba(255,255,255,0.5)";
export const LABEL_LIT = "rgba(255,255,255,0.88)";
export const NON_SCALING = "non-scaling-stroke";
const EASE = "easeInOut" as const;
export const LINEAR = "linear" as const;

export type Ease = typeof EASE | typeof LINEAR;

export const pctX = (x: number) => pct(x, STAGE_W);
export const pctY = (y: number) => pct(y, STAGE_H);

export const loop = (duration: number, times: number[], ease: Ease = EASE) => ({
   duration,
   times,
   ease: times.slice(1).map(() => ease),
   repeat: Infinity,
   driver: sceneDriver,
});

export const appear = (at: number, rise = 0.04) => ({
   opacity: [0, 0, 1, 1, 0, 0],
   times: [0, at, at + rise, 0.92, 0.97, 1],
});

export const sweep = (duration: number) => loop(duration, [0, 1], LINEAR);

export const fill: CSSProperties = { position: "absolute", inset: 0 };

export const svgLayer: CSSProperties = {
   ...fill,
   width: "100%",
   height: "100%",
   overflow: "visible",
};

export const boxAt = ([x, y]: Point, w: number, h: number): CSSProperties => ({
   position: "absolute",
   left: pctX(x),
   top: pctY(y),
   width: w,
   height: h,
   marginLeft: -w / 2,
   marginTop: -h / 2,
});

export const panel = (radius = 6): CSSProperties => ({
   borderRadius: radius,
   border: `1px solid ${HAIRLINE}`,
   background: `linear-gradient(rgba(255,255,255,0.03), rgba(255,255,255,0.03)), ${BG_PRIMARY}`,
});

export const tintPanel = (tint: string, radius = 6): CSSProperties => ({
   borderRadius: radius,
   border: `1px solid ${tint}59`,
   background: `linear-gradient(${tint}14, ${tint}14), ${BG_PRIMARY}`,
});

export const dotStyle = (size: number, color: string): CSSProperties => ({
   width: size,
   height: size,
   borderRadius: "50%",
   background: color,
});

export const label: CSSProperties = {
   fontFamily: MONO_FONT,
   fontSize: 8,
   fontWeight: 700,
   lineHeight: "8px",
   letterSpacing: "0.08em",
   textTransform: "uppercase",
   whiteSpace: "nowrap",
   color: LABEL_DIM,
};

export const labelAt = (
   [x, y]: Point,
   dy: number,
   color = LABEL_DIM,
): CSSProperties => ({
   ...label,
   position: "absolute",
   left: pctX(x),
   top: `calc(${pctY(y)} + ${dy}px)`,
   transform: "translateX(-50%)",
   color,
});

export const curveH = ([x0, y0]: Point, [x1, y1]: Point) => {
   const mx = (x0 + x1) / 2;
   return `M ${x0} ${y0} C ${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
};

export const curveV = ([x0, y0]: Point, [x1, y1]: Point) => {
   const my = (y0 + y1) / 2;
   return `M ${x0} ${y0} C ${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
};
