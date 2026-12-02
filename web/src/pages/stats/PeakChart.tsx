import { useMemo } from "react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { DURATION, EASING, MONO_FONT, TEXT_MUTED } from "@/constants/theme";
import useMotionPreference from "@hooks/useMotionPreference";

const W = 480;
const H = 150;
const PAD_X = 10;
const PAD_TOP = 28;
const PAD_BOTTOM = 8;
const BASELINE = H - PAD_BOTTOM;
const LABEL_FLIP = 0.6;

const DRAW: Variants = {
   hidden: { pathLength: 0, opacity: 0 },
   visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
         pathLength: { duration: 1.8, ease: "easeInOut" },
         opacity: { duration: 0.2 },
      },
   },
};
const FILL: Variants = {
   hidden: { opacity: 0 },
   visible: { opacity: 1, transition: { delay: 1.6, duration: 0.6 } },
};
const LAND: Variants = {
   hidden: { opacity: 0, scale: 0.6 },
   visible: {
      opacity: 1,
      scale: 1,
      transition: {
         delay: 1.75,
         duration: DURATION.default,
         ease: EASING.cinematic,
      },
   },
};
const SHOW: Variants = {
   hidden: { opacity: 0 },
   visible: { opacity: 1, transition: { delay: 1.9, duration: 0.3 } },
};
const MARK_ORIGIN = {
   transformBox: "fill-box",
   transformOrigin: "center",
} as const;

const toPoints = (values: number[], floor: number | null) => {
   const lo = floor ?? Math.min(...values);
   const span = Math.max(Math.max(...values) - lo, 1);
   const last = Math.max(values.length - 1, 1);
   return values.map((value, i) => ({
      x: PAD_X + ((W - 2 * PAD_X) * i) / last,
      y: PAD_TOP + (BASELINE - PAD_TOP) * (1 - (value - lo) / span),
   }));
};

const buildChart = (values: number[], floor: number | null) => {
   const points = toPoints(values, floor);
   const line = points
      .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
   const first = points[0];
   const end = points[points.length - 1];
   const peakValue = Math.max(...values);
   const peak = points[values.indexOf(peakValue)];
   return {
      line,
      area: `${line} L${end.x.toFixed(1)} ${BASELINE} L${first.x.toFixed(1)} ${BASELINE} Z`,
      end,
      peak,
      peakValue,
      flip: peak.x / W > LABEL_FLIP,
   };
};

interface PeakChartProps {
   values: number[];
   floor?: number | null;
   color: string;
   summary: string;
   peakLabel: (peak: number) => string;
   footer: [string, string, string];
}

const PeakChart = ({
   values,
   floor = null,
   color,
   summary,
   peakLabel,
   footer,
}: Readonly<PeakChartProps>) => {
   const { reducedMotion } = useMotionPreference();
   const chart = useMemo(
      () => (values.length < 2 ? null : buildChart(values, floor)),
      [values, floor],
   );
   if (!chart) return null;

   const labelShift = chart.flip
      ? "translate(calc(-100% - 10px), -50%)"
      : "translate(10px, -50%)";

   return (
      <motion.div
         initial={reducedMotion ? "visible" : "hidden"}
         whileInView="visible"
         viewport={{ once: true, amount: 0.5 }}
      >
         <span className="sr-only">{summary}</span>
         <div aria-hidden="true" style={{ position: "relative" }}>
            <svg
               viewBox={`0 0 ${W} ${H}`}
               style={{ display: "block", width: "100%", height: "auto" }}
            >
               {[PAD_TOP, (PAD_TOP + BASELINE) / 2, BASELINE].map((y) => (
                  <line
                     key={y}
                     x1={PAD_X}
                     x2={W - PAD_X}
                     y1={y}
                     y2={y}
                     style={{ stroke: "rgb(var(--ch-white) / 0.06)" }}
                  />
               ))}
               <motion.path
                  variants={FILL}
                  d={chart.area}
                  fill={`${color}14`}
               />
               <motion.path
                  variants={DRAW}
                  d={chart.line}
                  fill="none"
                  stroke={color}
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  strokeLinecap="round"
               />
               <motion.circle
                  variants={LAND}
                  cx={chart.peak.x}
                  cy={chart.peak.y}
                  r={7}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.5}
                  style={MARK_ORIGIN}
               />
               <motion.circle
                  variants={LAND}
                  cx={chart.end.x}
                  cy={chart.end.y}
                  r={3.5}
                  fill={color}
                  style={MARK_ORIGIN}
               />
            </svg>
            <span
               style={{
                  position: "absolute",
                  left: `${(chart.peak.x / W) * 100}%`,
                  top: `${(chart.peak.y / H) * 100}%`,
                  transform: labelShift,
                  whiteSpace: "nowrap",
               }}
            >
               <motion.span
                  variants={SHOW}
                  style={{
                     display: "block",
                     fontFamily: MONO_FONT,
                     fontSize: 11,
                     fontWeight: 700,
                     letterSpacing: "0.12em",
                     color,
                  }}
               >
                  {peakLabel(chart.peakValue)}
               </motion.span>
            </span>
         </div>
         <div
            aria-hidden="true"
            style={{
               display: "flex",
               justifyContent: "space-between",
               marginTop: 6,
               fontFamily: MONO_FONT,
               fontSize: 11,
               color: TEXT_MUTED,
            }}
         >
            {footer.map((text, i) => (
               <span key={i}>{text}</span>
            ))}
         </div>
      </motion.div>
   );
};

export default PeakChart;
