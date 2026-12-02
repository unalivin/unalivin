import type { CSSProperties } from "react";
import type { MotionStyle } from "motion/react";
import {
   INK,
   clock,
   label,
   line,
   loopProps,
   pctX,
   pctY,
   ride,
   route,
   shown,
} from "@pages/projects/covers/kit/sceneTokens";
import type { Box, Loop, Pt } from "@pages/projects/covers/kit/sceneTokens";

export const END = 0.92;
export const GONE = 0.95;

export const play = (loop: Loop) => {
   const props = loopProps(loop);
   const initial = Object.fromEntries(
      Object.entries(props.animate).map(([key, frames]) => [key, frames[0]]),
   );
   return { ...props, initial };
};

const SCALE_IN = [0, 0, 1, 1, 1, 0, 0];
const growKeys = (from: number, to: number) => ({
   times: [0, from, to, END, GONE, 0.98, 1],
   opacity: [1, 1, 1, 1, 0, 0, 1],
});

export const timeline = (duration: number) => {
   const beat = clock(duration);
   return {
      beat,
      held: (on: number): Loop => beat(shown(on, GONE)),
      pop: (at: number): Loop =>
         beat({
            times: [0, at, at + 0.03, at + 0.05, END, GONE, 1],
            opacity: [0, 0, 1, 1, 1, 0, 0],
            scale: [0.9, 0.9, 1.06, 1, 1, 1, 0.9],
         }),
      growX: (from: number, to: number): Loop =>
         beat({ ...growKeys(from, to), scaleX: SCALE_IN }),
      growY: (from: number, to: number): Loop & { scaleY: number[] } => ({
         ...beat(growKeys(from, to)),
         scaleY: SCALE_IN,
      }),
      hop: (a: Pt, b: Pt, start: number, end: number): Loop =>
         beat(
            ride(route(line(a, b)), [
               [start, 0],
               [end, 1],
            ]),
         ),
   };
};

export const { beat, held, pop, growX, growY, hop } = timeline(6);

export const area = ([x, y, w, h]: Box): CSSProperties => ({
   position: "absolute",
   left: pctX(x),
   top: pctY(y),
   width: pctX(w),
   height: pctY(h),
});

export const boxAt = ([x, y]: Pt, w: number, h: number): CSSProperties => ({
   position: "absolute",
   left: pctX(x),
   top: pctY(y),
   width: w,
   height: h,
   marginLeft: -w / 2,
   marginTop: -h / 2,
});

export const chip = (tint: string, [x, y]: Pt): MotionStyle => ({
   ...label,
   left: pctX(x),
   top: pctY(y),
   x: "-50%",
   y: "-50%",
   padding: "2px 4px",
   borderRadius: 3,
   border: `1px solid ${tint}80`,
   background: `${tint}1a`,
   color: tint,
});

export const containerGlyph = (tint: string): CSSProperties => ({
   ...boxAt([0, 0], 15, 10),
   borderRadius: 2,
   border: `1px solid ${tint}`,
   background: `repeating-linear-gradient(90deg, ${tint}66 0 1px, ${INK} 1px 4px)`,
});
