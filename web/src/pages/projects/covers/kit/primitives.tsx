import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import useMotionPreference from "@hooks/useMotionPreference";
import {
   BASE_GRADIENT,
   NON_SCALING,
   STAGE_H,
   STAGE_W,
   W03,
   W10,
   W55,
   dotAt,
   label,
   layer,
   loopProps,
   pctX,
   pctY,
} from "./sceneTokens";
import type { Box, Loop, Pt } from "./sceneTokens";

const VIEWBOX = `0 0 ${STAGE_W} ${STAGE_H}`;
const shell: CSSProperties = {
   ...layer,
   overflow: "hidden",
   background: BASE_GRADIENT,
};
const svgFill: CSSProperties = { ...layer, width: "100%", height: "100%" };

interface ShellProps {
   tint: string;
   focus: string;
   texture: CSSProperties;
   stage: ReactNode;
   children?: ReactNode;
   fit?: "stretch" | "contain";
   flush?: boolean;
}

const framed: CSSProperties = {
   position: "absolute",
   inset: 0,
   display: "flex",
   alignItems: "center",
   justifyContent: "center",
   overflow: "hidden",
};

const fitted: CSSProperties = {
   position: "relative",
   width: "100%",
   height: "auto",
   aspectRatio: `${STAGE_W} / ${STAGE_H}`,
   maxHeight: "100%",
};

const inner: CSSProperties = { position: "absolute", inset: 0 };

export const Shell = ({
   tint,
   focus,
   texture,
   stage,
   children,
   fit = "stretch",
   flush = false,
}: ShellProps) => (
   <div
      aria-hidden="true"
      style={flush ? { ...shell, background: "transparent" } : shell}
   >
      <div style={{ ...layer, ...texture }} />
      <div
         style={{
            ...layer,
            background: `radial-gradient(circle at ${focus}, ${tint}1f, transparent 60%)`,
         }}
      />
      <div style={fit === "contain" ? framed : inner}>
         <div style={fit === "contain" ? fitted : inner}>
            <svg
               aria-hidden="true"
               viewBox={VIEWBOX}
               preserveAspectRatio="none"
               style={svgFill}
            >
               {stage}
            </svg>
            {children}
         </div>
      </div>
   </div>
);

interface PanelProps {
   box: Box;
   rx?: number;
   fill?: string;
   stroke?: string;
}

export const Panel = ({
   box: [x, y, w, h],
   rx = 7,
   fill = W03,
   stroke = W10,
}: PanelProps) => (
   <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={rx}
      fill={fill}
      stroke={stroke}
      vectorEffect={NON_SCALING}
   />
);

export const Bar = ({
   box: [x, y, w, h],
   fill,
}: {
   box: Box;
   fill: string;
}) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />;

interface WireProps {
   d: string;
   stroke?: string;
   width?: number;
}

export const Wire = ({ d, stroke = W10, width = 1 }: WireProps) => (
   <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      vectorEffect={NON_SCALING}
   />
);

interface TraceProps {
   d: string;
   color: string;
   width: number;
   loop: Loop;
}

const peak = (keys?: number[]) => (keys ? Math.max(...keys) : 1);

export const Trace = ({ d, color, width, loop }: Readonly<TraceProps>) => {
   const { reducedMotion } = useMotionPreference();
   const base = { d, fill: "none", stroke: color, strokeWidth: width };
   if (!reducedMotion) return <motion.path {...base} {...loopProps(loop)} />;
   if (loop.pathOffset) return null;
   return (
      <path
         {...base}
         pathLength={1}
         strokeDasharray={`${peak(loop.pathLength)} 1`}
         opacity={peak(loop.opacity)}
      />
   );
};

interface DotProps {
   color: string;
   size?: number;
   loop: Loop;
}

export const Packet = ({ color, size = 5, loop }: DotProps) => (
   <motion.div style={layer} {...loopProps(loop)}>
      <span style={dotAt([0, 0], size, color)} />
   </motion.div>
);

export const Pip = ({
   at,
   color,
   size = 4,
   loop,
}: Partial<DotProps> & { at: Pt; color: string }) => {
   const style = dotAt(at, size, color);
   if (loop) return <motion.span style={style} {...loopProps(loop)} />;
   return <span style={style} />;
};

interface LabelProps {
   at: Pt;
   children: string;
   color?: string;
   centered?: boolean;
   loop?: Loop;
}

export const Label = ({
   at: [x, y],
   children,
   color = W55,
   centered,
   loop,
}: LabelProps) => {
   const style: CSSProperties = {
      ...label,
      left: pctX(x),
      top: pctY(y),
      color,
      transform: centered ? "translate(-50%, -50%)" : "translateY(-50%)",
   };
   if (loop) {
      return (
         <motion.span style={style} {...loopProps(loop)}>
            {children}
         </motion.span>
      );
   }
   return <span style={style}>{children}</span>;
};
