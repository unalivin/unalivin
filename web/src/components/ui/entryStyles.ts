import type { CSSProperties } from "react";
import { TEXT_SECONDARY } from "@/constants/theme";

export const LOGO_TILE = 44;
export const LOGO_GAP = 14;

export const ENTRY_INDENT = LOGO_TILE + LOGO_GAP;

export const ENTRY_SIDE_WIDTH = "clamp(260px, 36%, 340px)";

export const ENTRY_TEXT: CSSProperties = {
   color: TEXT_SECONDARY,
   fontSize: 14,
   lineHeight: 1.7,
};
