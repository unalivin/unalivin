import {
   getOpenSourceContributions,
   getCommunityDiscussions,
} from "@data/projects";
import { getSectionCopy } from "@data/sections";
import type {
   Project,
   ProjectFilter,
   OpenSourceContribution,
   CommunityDiscussion,
} from "@/types";
import { AMBER, LAVENDER_LIGHT, GREEN, LAVENDER_SOFT } from "@/constants/theme";

export const FILTERS = [
   "All",
   "Featured",
   "Community",
   "Collab",
   "Others",
] as const satisfies readonly ProjectFilter[];

const FILTER_LABELS = getSectionCopy("projects").filters;

export type ProjectCategory = Exclude<ProjectFilter, "All">;

export const filterLabel = (filter: ProjectFilter): string =>
   FILTER_LABELS[filter];

export interface CategoryColors {
   accent: string;
   gradient: string;
   bgAlpha: string;
   borderAlpha: string;
}

const CATEGORY_COLORS: Record<string, CategoryColors> = {
   Featured: {
      accent: LAVENDER_LIGHT,
      gradient: `linear-gradient(to right, ${LAVENDER_LIGHT}, #f0ece4)`,
      bgAlpha: "rgb(var(--ch-blue-light) / ",
      borderAlpha: "rgb(var(--ch-blue-light) / ",
   },
   Community: {
      accent: GREEN,
      gradient: `linear-gradient(to right, ${GREEN}, #8f8a80)`,
      bgAlpha: "rgb(var(--ch-green) / ",
      borderAlpha: "rgb(var(--ch-green) / ",
   },
   Collab: {
      accent: LAVENDER_SOFT,
      gradient: `linear-gradient(to right, ${LAVENDER_SOFT}, #e4dfd6)`,
      bgAlpha: "rgb(var(--ch-sky) / ",
      borderAlpha: "rgb(var(--ch-sky) / ",
   },
   Others: {
      accent: AMBER,
      gradient: `linear-gradient(to right, ${AMBER}, #b36b00)`,
      bgAlpha: "rgb(var(--ch-amber) / ",
      borderAlpha: "rgb(var(--ch-amber) / ",
   },
};

export const getCategoryColors = (category: string): CategoryColors =>
   CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Others;

export interface ProjectWithCategory extends Project {
   category: ProjectCategory;
}

export const OPEN_SOURCE_CONTRIBUTIONS: OpenSourceContribution[] =
   getOpenSourceContributions();

export const COMMUNITY_DISCUSSIONS: CommunityDiscussion[] =
   getCommunityDiscussions();
