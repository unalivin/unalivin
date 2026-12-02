import {
   Bot,
   Brain,
   Code,
   Handshake,
   Network,
   ShieldCheck,
   Workflow,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ServiceKey } from "@/types";
import {
   LAVENDER_LIGHT,
   LAVENDER_PALE,
   LAVENDER_SOFT,
} from "@/constants/theme";

export const SERVICE_ICONS: Record<ServiceKey, LucideIcon> = {
   "forward-deployed": Handshake,
   "landing-zones": ShieldCheck,
   "iac-cicd": Workflow,
   "cloud-networking": Network,
   "mlops-genai": Brain,
   "agent-tooling": Bot,
   "full-stack": Code,
};

interface AccentColor {
   iconBg: string;
   icon: string;
   dot: string;
}

const TONES = [LAVENDER_LIGHT, LAVENDER_SOFT, LAVENDER_PALE];

export const accentFor = (index: number): AccentColor => {
   const tone = TONES[index % TONES.length];
   return { iconBg: `${tone}1a`, icon: tone, dot: tone };
};

export const ART_CANVAS = 80;
export const ART_COLUMN = 300;
export const ART_SCALE_DESKTOP = 2.3;
export const ART_SCALE_COMPACT = 2;
export const ART_STRIP_HEIGHT = 190;
export const ART_LABEL_PX = 8;

export const ART_CANVAS_WIDE = 160;
const WIDE_ART: ReadonlySet<ServiceKey> = new Set(["forward-deployed"]);
export const isWideArt = (key: ServiceKey) => WIDE_ART.has(key);
export const ART_COLUMN_WIDE = 420;
