import { Mic2, FileText, GraduationCap } from "lucide-react";
import { LAVENDER_LIGHT, LAVENDER_SOFT, GREEN } from "@/constants/theme";

export const CONTRIB_ICON = {
   talk: Mic2,
   publication: FileText,
   program: GraduationCap,
} as const;

export const CONTRIB_TYPE_COLOR = {
   talk: LAVENDER_LIGHT,
   publication: LAVENDER_SOFT,
   program: GREEN,
} as const;
