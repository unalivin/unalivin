import type { CSSProperties } from "react";
import {
   LAVENDER,
   LAVENDER_LIGHT,
   LAVENDER_PALE,
   MONO_FONT,
   LAVENDER_SOFT,
   TEXT_SECONDARY,
} from "@/constants/theme";

export interface SplitSegment {
   key: string;
   label: string;
   weight: number;
   display: string;
   color: string;
}

export const CAPTION_STYLE: CSSProperties = {
   fontFamily: MONO_FONT,
   fontSize: 11,
   fontWeight: 700,
   letterSpacing: "0.14em",
   textTransform: "uppercase",
   color: TEXT_SECONDARY,
};

const LANGUAGE_COLORS: Record<string, string> = {
   Go: "#00ADD8",
   Python: "#3572A5",
   JavaScript: "#f1e05a",
   TypeScript: "#3178c6",
   Rust: "#dea584",
   C: "#8a8a8a",
   "C++": "#f34b7d",
   "C#": "#178600",
   Java: "#b07219",
   Kotlin: "#A97BFF",
   Swift: "#F05138",
   Lua: "#4a5fd0",
   Shell: "#89e051",
   PowerShell: "#012456",
   HTML: "#e34c26",
   CSS: "#9b5fd1",
   Dockerfile: "#384d54",
   Makefile: "#6fa04a",
   Nix: "#7e7eff",
   Zig: "#ec915c",
   PHP: "#8892bf",
   Ruby: "#cc342d",
   Vue: "#41b883",
   Batchfile: "#C1F12E",
};

export const languageColor = (name: string, index: number): string =>
   LANGUAGE_COLORS[name] ?? LANGUAGE_SHADES[index % LANGUAGE_SHADES.length];

export const LANGUAGE_SHADES = [
   LAVENDER,
   LAVENDER_LIGHT,
   LAVENDER,
   LAVENDER_SOFT,
   LAVENDER_PALE,
   LAVENDER_PALE,
];

export const DIFFICULTY_SHADES = {
   easy: "#00b8a3",
   medium: "#ffc01e",
   hard: "#ef4743",
};

const ROUND = { strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const FIGURE_TONES = {
   solid: { fill: LAVENDER_LIGHT },
   half: { fill: `${LAVENDER_LIGHT}99` },
   faint: { fill: `${LAVENDER_LIGHT}40` },
   ring: { fill: "none", stroke: LAVENDER_LIGHT, strokeWidth: 1.2 },
   line: { fill: "none", stroke: LAVENDER_LIGHT, strokeWidth: 1.6, ...ROUND },
   bold: { fill: "none", stroke: LAVENDER_LIGHT, strokeWidth: 2.2, ...ROUND },
   dim: {
      fill: "none",
      stroke: `${LAVENDER_LIGHT}73`,
      strokeWidth: 1.2,
      ...ROUND,
   },
   track: {
      fill: "none",
      stroke: "rgba(255, 255, 255, 0.16)",
      strokeWidth: 1.2,
      ...ROUND,
   },
} as const;

export type FigureTone = keyof typeof FIGURE_TONES;
