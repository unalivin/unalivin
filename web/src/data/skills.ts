import type { SkillCategoryKey, SkillsData, SkillsFile } from "@/types";
import skillsData from "../../data/skills.json";

const skillsFile = skillsData as SkillsFile;

export const getSkills = (): SkillsData => skillsFile;

export const getSkillCategoryLabel = (key: SkillCategoryKey): string =>
   skillsFile.categories[key].label;

export const getHeroStack = (): string[] => skillsFile.hero_stack ?? [];
