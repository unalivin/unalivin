import { personal, sections, ui } from "virtual:copy-shell";
import type { ContentSectionId } from "@/constants/sections";
import type { SocialProfile } from "@/types";
import { fillTemplate } from "@utils/fillTemplate";

export const getName = (): string => personal.name;
export const getRole = (): string => personal.role;
export const getSocialProfiles = (): SocialProfile[] =>
   personal.social_profiles;
export const getIntro = (): string => personal.intro;
export const getRoleLabel = (): string => personal.role_label;
export const getHeroTaglines = (): string[] => personal.hero_taglines;
export const getHeadline = (): string => personal.headline;
export const getHeroGreeting = (): string => personal.hero_greeting;
export const getResumeUrl = (): string => personal.site.resume_url;

export const getUiCopy = () => ui;

export const newTabLabel = (label: string): string =>
   fillTemplate(ui.new_tab, { label });

export const getSectionCopy = (id: ContentSectionId) => sections[id];
