import { getSectionCopy } from "@data/copyShell";
import educationData from "../../data/education.json";
import achievementsData from "../../data/achievements.json";

const SECTION_LAYOUT = [
   { id: "about", surface: "section-darker" },
   { id: "experience", surface: "section-dark" },
   { id: "education", surface: "section-darker" },
   { id: "skills", surface: "section-dark" },
   { id: "projects", surface: "section-darker" },
   { id: "achievements", surface: "section-dark" },
   { id: "services", surface: "section-darker" },
   { id: "stats", surface: "section-dark" },
   { id: "news", surface: "section-darker" },
   { id: "contact", surface: "section-dark" },
] as const;

export type ContentSectionId = (typeof SECTION_LAYOUT)[number]["id"];

const HAS_CONTENT: Partial<Record<string, boolean>> = {
   education: educationData.length > 0,
   achievements:
      achievementsData.certifications.length > 0 ||
      achievementsData.learning_badges.length > 0 ||
      achievementsData.achievements.length > 0,
};

export const CONTENT_SECTIONS = SECTION_LAYOUT.filter(
   (section) => HAS_CONTENT[section.id] ?? true,
).map((section, index) => ({
   ...section,
   surface: index % 2 === 0 ? "section-darker" : "section-dark",
   label: getSectionCopy(section.id).nav,
}));

export const NAV_SECTIONS = CONTENT_SECTIONS.map(({ id, label }) => ({
   id,
   label,
}));

export const NAV_PRIMARY_IDS: readonly ContentSectionId[] = [
   "about",
   "experience",
   "projects",
   "skills",
];

export const NAV_MORE_BLURBS: Partial<Record<ContentSectionId, string>> =
   Object.fromEntries(
      CONTENT_SECTIONS.flatMap(({ id }) => {
         const { blurb } = getSectionCopy(id);
         return blurb ? [[id, blurb] as const] : [];
      }),
   );
