import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { GREEN } from "@/constants/theme";
import {
   BASE_GRADIENT,
   INK,
   NON_SCALING,
   STAGE_H,
   STAGE_W,
   W16,
   W25,
   layer,
} from "@pages/projects/covers/kit/sceneTokens";
import type { Box, Loop, Pt } from "@pages/projects/covers/kit/sceneTokens";
import { boxAt, play } from "./sceneParts";

const root: CSSProperties = {
   ...layer,
   overflow: "hidden",
   background: BASE_GRADIENT,
   containerType: "size",
};

const stageBox: CSSProperties = {
   position: "absolute",
   left: "50%",
   top: "50%",
   width: `min(100cqw, ${(STAGE_W / STAGE_H) * 100}cqh)`,
   height: `min(100cqh, ${(STAGE_H / STAGE_W) * 100}cqw)`,
   transform: "translate(-50%, -50%)",
};

const svgBox: CSSProperties = { ...layer, width: "100%", height: "100%" };

interface FrameProps {
   tint: string;
   focus: string;
   texture: CSSProperties;
   stage: ReactNode;
   children?: ReactNode;
}

export const Frame = ({
   tint,
   focus,
   texture,
   stage,
   children,
}: Readonly<FrameProps>) => {
   const wash = `radial-gradient(circle at ${focus}, ${tint}1f, transparent 60%)`;
   return (
      <div aria-hidden="true" style={root}>
         <div style={{ ...layer, ...texture }} />
         <div style={{ ...layer, background: wash }} />
         <div style={stageBox}>
            <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} style={svgBox}>
               {stage}
            </svg>
            {children}
         </div>
      </div>
   );
};

export { Trace as Draw } from "@pages/projects/covers/kit/primitives";

interface DashedProps {
   d: string;
   stroke?: string;
   dash?: string;
}

export const Dashed = ({
   d,
   stroke = W16,
   dash = "2 3",
}: Readonly<DashedProps>) => (
   <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeDasharray={dash}
      vectorEffect={NON_SCALING}
   />
);

export const Slot = ({
   box: [x, y, w, h],
   rx = 3,
}: Readonly<{ box: Box; rx?: number }>) => (
   <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={rx}
      fill="none"
      stroke={W16}
      strokeDasharray="2 2"
      vectorEffect={NON_SCALING}
   />
);

export const Layer = ({
   loop,
   children,
}: Readonly<{ loop: Loop; children: ReactNode }>) => (
   <motion.div style={layer} {...play(loop)}>
      {children}
   </motion.div>
);

const gateStyle = (at: Pt, open: boolean): CSSProperties => ({
   ...boxAt(at, 14, 8),
   borderRadius: 2,
   border: `1px solid ${open ? GREEN : W25}`,
   background: open ? `${GREEN}33` : INK,
});

export const Gate = ({ at, loop }: Readonly<{ at: Pt; loop: Loop }>) => (
   <>
      <div style={gateStyle(at, false)} />
      <Layer loop={loop}>
         <div style={gateStyle(at, true)} />
      </Layer>
   </>
);
