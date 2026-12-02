import {
   BadgeCheck,
   Briefcase,
   GitMerge,
   GraduationCap,
   MessagesSquare,
   Rocket,
   Trophy,
   type LucideIcon,
} from "lucide-react";
import type { NewsType } from "@/types";
import { getSectionCopy } from "@data/sections";
import {
   LAVENDER,
   LAVENDER_LIGHT,
   LAVENDER_PALE,
   LAVENDER_SOFT,
} from "@/constants/theme";

interface NewsTypeMeta {
   chip: string;
   label: string;
   icon: LucideIcon;
   tone: string;
}

const TYPE_COPY = getSectionCopy("news").types;

export const NEWS_TYPES: Record<NewsType, NewsTypeMeta> = {
   launch: { ...TYPE_COPY.launch, icon: Rocket, tone: LAVENDER_LIGHT },
   oss: { ...TYPE_COPY.oss, icon: GitMerge, tone: LAVENDER_SOFT },
   award: { ...TYPE_COPY.award, icon: Trophy, tone: LAVENDER_PALE },
   community: { ...TYPE_COPY.community, icon: MessagesSquare, tone: "#7a9dff" },
   cert: { ...TYPE_COPY.cert, icon: BadgeCheck, tone: "#9d4dff" },
   education: { ...TYPE_COPY.education, icon: GraduationCap, tone: "#ffd98c" },
   work: { ...TYPE_COPY.work, icon: Briefcase, tone: LAVENDER },
};

export const NEWS_TYPE_ORDER = Object.keys(NEWS_TYPES) as NewsType[];

export type NewsFilter = NewsType | "all";

export const COLLAPSED_COUNT = 6;
