import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { GREEN } from "@/constants/theme";
import { BASE_GRADIENT } from "../kit/sceneTokens";
import {
   FILL,
   LABEL,
   LINEAR,
   SOLID_FILL,
   VIEW_BOX,
   VIEW_W,
   W03,
   W05,
   W10,
   hair,
   loop,
   packetTrack,
   pin,
   px,
   py,
   rect,
   windowKeys,
   windowTimes,
   type Leg,
} from "./kit";

type LatticeKind = "grid" | "rules" | "dots" | "crosses";

const range = (from: number, to: number, step: number) =>
   Array.from(
      { length: Math.floor((to - from) / step) + 1 },
      (_, i) => from + i * step,
   );

const GRID_D = [
   ...range(10, 150, 10).map((x) => `M ${x} 0 V 100`),
   ...range(10, 90, 10).map((y) => `M 0 ${y} H 160`),
].join(" ");
const RULES_D = range(8, 96, 8)
   .map((y) => `M 0 ${y} H 160`)
   .join(" ");
const CROSSES_D = range(10, 150, 20)
   .flatMap((x) =>
      range(10, 90, 20).map(
         (y) => `M ${x - 1.2} ${y} H ${x + 1.2} M ${x} ${y - 1.2} V ${y + 1.2}`,
      ),
   )
   .join(" ");
const LATTICE_D: Record<Exclude<LatticeKind, "dots">, string> = {
   grid: GRID_D,
   rules: RULES_D,
   crosses: CROSSES_D,
};
const DOTS: CSSProperties = {
   ...FILL,
   opacity: 0.08,
   backgroundImage:
      "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
   backgroundSize: "14px 14px",
};

export const Wires = ({ children }: { children: ReactNode }) => (
   <svg
      aria-hidden="true"
      viewBox={VIEW_BOX}
      preserveAspectRatio="none"
      style={{ ...FILL, width: "100%", height: "100%" }}
   >
      {children}
   </svg>
);

const Lattice = ({ kind }: { kind: LatticeKind }) => {
   if (kind === "dots") return <div style={DOTS} />;
   return (
      <Wires>
         <path d={LATTICE_D[kind]} {...hair(W05)} />
      </Wires>
   );
};

interface SceneRootProps {
   tint: string;
   focus: string;
   lattice?: LatticeKind;
   children?: ReactNode;
}

export const SceneRoot = ({
   tint,
   focus,
   lattice,
   children,
}: SceneRootProps) => (
   <div
      aria-hidden="true"
      style={{
         ...FILL,
         overflow: "hidden",
         background: `radial-gradient(circle at ${focus}, ${tint}1f, transparent 60%), ${BASE_GRADIENT}`,
      }}
   >
      {lattice && <Lattice kind={lattice} />}
      {children}
   </div>
);

interface PanelProps {
   x: number;
   y: number;
   w: number;
   h: number;
   edge?: string;
   solid?: boolean;
   radius?: number;
}

export const Panel = ({
   x,
   y,
   w,
   h,
   edge = W10,
   solid = false,
   radius = 7,
}: PanelProps) => (
   <div
      style={{
         ...rect(x, y, w, h),
         borderRadius: radius,
         border: `1px solid ${edge}`,
         background: solid ? SOLID_FILL : W03,
      }}
   />
);

interface LabelProps {
   x: number;
   y: number;
   text: string;
   color: string;
   size?: number;
   anchor?: "start" | "end";
}

export const Label = ({
   x,
   y,
   text,
   color,
   size = 9,
   anchor = "start",
}: LabelProps) => {
   const horizontal =
      anchor === "end" ? { right: px(VIEW_W - x) } : { left: px(x) };
   return (
      <span
         style={{
            ...LABEL,
            position: "absolute",
            ...horizontal,
            top: py(y),
            marginTop: -size / 2,
            fontSize: size,
            color,
         }}
      >
         {text}
      </span>
   );
};

export const Text = ({
   text,
   color,
   size = 9,
}: {
   text: string;
   color: string;
   size?: number;
}) => <span style={{ ...LABEL, fontSize: size, color }}>{text}</span>;

interface BarProps {
   x: number;
   y: number;
   w: number;
   color: string;
}

export const Bar = ({ x, y, w, color }: BarProps) => (
   <span
      style={{
         ...pin(x, y),
         width: px(w),
         height: 3,
         marginTop: -1.5,
         borderRadius: 1.5,
         background: color,
      }}
   />
);

interface DotProps {
   x: number;
   y: number;
   color: string;
   size?: number;
   ring?: boolean;
}

export const Dot = ({ x, y, color, size = 5, ring = false }: DotProps) => (
   <span
      style={{
         ...pin(x, y),
         width: size,
         height: size,
         margin: -size / 2,
         borderRadius: "50%",
         boxSizing: "border-box",
         ...(ring ? { border: `1px solid ${color}` } : { background: color }),
      }}
   />
);

interface PacketProps {
   tint: string;
   legs: readonly Leg[];
   cycle: number;
   children?: ReactNode;
}

const HEAD = 5;

export const Packet = ({ tint, legs, cycle, children }: PacketProps) => {
   const track = packetTrack(legs);
   return (
      <motion.div
         initial={{ opacity: 0 }}
         animate={{ x: track.x, y: track.y, opacity: track.opacity }}
         transition={loop(cycle, track.times, LINEAR)}
         style={FILL}
      >
         {children ?? (
            <>
               <span
                  style={{
                     position: "absolute",
                     left: -20,
                     top: -0.75,
                     width: 19,
                     height: 1.5,
                     background: `linear-gradient(90deg, transparent, ${tint}aa)`,
                  }}
               />
               <span
                  style={{
                     position: "absolute",
                     width: HEAD,
                     height: HEAD,
                     margin: -HEAD / 2,
                     borderRadius: "50%",
                     background: tint,
                  }}
               />
            </>
         )}
      </motion.div>
   );
};

interface PopProps {
   x: number;
   y: number;
   cycle: number;
   on: number;
   off: number;
   size: number;
   rest?: number;
   children?: ReactNode;
   style?: CSSProperties;
}

export const Pop = ({
   x,
   y,
   cycle,
   on,
   off,
   size,
   rest = 0,
   children,
   style,
}: PopProps) => {
   const restScale = rest > 0 ? 1 : 0.6;
   return (
      <motion.div
         initial={{ opacity: rest, scale: restScale }}
         animate={{
            opacity: windowKeys(rest, 1),
            scale: windowKeys(restScale, 1),
         }}
         transition={loop(cycle, windowTimes(on, off))}
         style={{
            ...pin(x, y),
            width: size,
            height: size,
            margin: -size / 2,
            display: "grid",
            placeItems: "center",
            ...style,
         }}
      >
         {children}
      </motion.div>
   );
};

const CheckGlyph = ({ color = GREEN }: { color?: string }) => (
   <span
      style={{
         display: "block",
         width: 6,
         height: 3,
         marginTop: -1.5,
         borderLeft: `1.75px solid ${color}`,
         borderBottom: `1.75px solid ${color}`,
         transform: "rotate(-45deg)",
      }}
   />
);

export const OkRing = ({ size = 12 }: { size?: number }) => (
   <span
      style={{
         width: size,
         height: size,
         borderRadius: "50%",
         border: `1px solid ${GREEN}88`,
         background: `${GREEN}14`,
         display: "grid",
         placeItems: "center",
      }}
   >
      <CheckGlyph />
   </span>
);
