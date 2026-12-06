import type { CSSProperties } from "react";

export type LogIconName =
   | "file"
   | "syslog"
   | "json"
   | "parse"
   | "redact"
   | "merge"
   | "database"
   | "pulse"
   | "bell"
   | "case"
   | "chain"
   | "layers"
   | "window"
   | "terminal"
   | "prompt";

const PATHS: Record<LogIconName, readonly string[]> = {
   file: [
      "M4 1.5h5.5L13 5v9.5H4z",
      "M9.5 1.5V5H13",
      "M6.3 8.6h4.4M6.3 11.2h4.4",
   ],
   syslog: [
      "M8 9.2v5.3",
      "M8 5.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z",
      "M5.2 4.6a4 4 0 0 0 0 4.8M10.8 4.6a4 4 0 0 1 0 4.8",
      "M3 2.6a7 7 0 0 0 0 8.8M13 2.6a7 7 0 0 1 0 8.8",
   ],
   json: [
      "M6 2.5C4.5 2.5 4.5 3.5 4.5 5v1.2C4.5 7.2 4 8 3 8c1 0 1.5.8 1.5 1.8V11c0 1.5 0 2.5 1.5 2.5",
      "M10 2.5c1.5 0 1.5 1 1.5 2.5v1.2c0 1 .5 1.8 1.5 1.8-1 0-1.5.8-1.5 1.8V11c0 1.5 0 2.5-1.5 2.5",
   ],
   parse: ["M2 3h12v10H2z", "M2 6.4h12", "M6.5 3v10", "M10.2 6.4V13"],
   redact: [
      "M8 1.5l5 2v4.2c0 3-2.2 5.2-5 6.8-2.8-1.6-5-3.8-5-6.8V3.5z",
      "M5.6 8h4.8",
   ],
   merge: ["M3 3l5 5M13 3L8 8", "M8 8v5.5", "M6 11.7l2 2 2-2"],
   database: [
      "M3 4c0-1.2 2.2-2 5-2s5 .8 5 2-2.2 2-5 2-5-.8-5-2z",
      "M3 4v8c0 1.2 2.2 2 5 2s5-.8 5-2V4",
      "M3 8c0 1.2 2.2 2 5 2s5-.8 5-2",
   ],
   pulse: ["M1.5 8h3l1.8-4.6 3.2 9.2 1.7-4.6h3.3"],
   bell: [
      "M8 1.8c-2.4 0-4 1.8-4 4.2v2.5l-1.2 2.3h10.4L12 8.5V6c0-2.4-1.6-4.2-4-4.2z",
      "M6.5 12.8a1.6 1.6 0 0 0 3 0",
   ],
   case: ["M2 3.5h4l1.5 1.8H14v7.2H2z", "M5.6 9l1.8 1.8 3.2-3.3"],
   chain: [
      "M6.5 9.5l3-3",
      "M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1",
      "M9 11.5l-1 1a2.5 2.5 0 0 1-3.5-3.5l1-1",
   ],
   layers: ["M8 2l6 3-6 3-6-3z", "M2 8l6 3 6-3", "M2 11l6 3 6-3"],
   window: ["M2 3h12v10H2z", "M2 6h12", "M4.2 4.5h.01M6.2 4.5h.01"],
   terminal: ["M2 3h12v10H2z", "M4.6 6.5l2 1.5-2 1.5", "M8 10.4h3.4"],
   prompt: ["M3 5l3 3-3 3", "M8 12h5"],
};

interface LogIconProps {
   name: LogIconName;
   size?: number;
   x?: number;
   y?: number;
   color?: string;
   width?: number;
   style?: CSSProperties;
}

const LogIcon = ({
   name,
   size = 16,
   x,
   y,
   color = "currentColor",
   width = 1.3,
   style,
}: Readonly<LogIconProps>) => (
   <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      x={x}
      y={y}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
   >
      {PATHS[name].map((d) => (
         <path key={d} d={d} />
      ))}
   </svg>
);

export default LogIcon;
