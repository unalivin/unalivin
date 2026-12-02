import type { ContentSectionId } from "@/constants/sections";
import type { SectionCopyMap } from "@/types";
import sectionsData from "../../data/sections.json";

const sections = sectionsData as SectionCopyMap;

export const getSectionCopy = <K extends ContentSectionId>(
   id: K,
): SectionCopyMap[K] => sections[id];
