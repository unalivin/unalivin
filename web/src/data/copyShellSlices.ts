import type { ContentSectionId } from "@/constants/sections";
import type { SectionCopyMap, UiCopy } from "@/types";

type PersonalFile = typeof import("../../data/personal.json");

const pick = <T extends object, K extends keyof T>(
   source: T,
   keys: readonly K[],
): Pick<T, K> =>
   Object.fromEntries(keys.map((key) => [key, source[key]])) as Pick<T, K>;

export const slicePersonal = (personal: PersonalFile) => ({
   ...pick(personal, [
      "name",
      "role",
      "role_label",
      "intro",
      "hero_taglines",
      "headline",
      "hero_greeting",
      "social_profiles",
   ]),
   site: pick(personal.site, ["resume_url"]),
});

export const sliceUi = (ui: UiCopy) => ({
   ...pick(ui, [
      "new_tab",
      "profile_label",
      "skip_link",
      "error",
      "section",
      "nav",
      "hero",
      "motion",
      "back_to_top",
      "common",
   ]),
   cv: pick(ui.cv, ["load_failed"]),
});

export const sliceSections = (sections: SectionCopyMap) =>
   Object.fromEntries(
      Object.entries(sections).map(([id, copy]) => [
         id,
         pick(copy, ["nav", "blurb"]),
      ]),
   ) as Record<ContentSectionId, Pick<SectionCopyMap[string], "nav" | "blurb">>;

export type PersonalShell = ReturnType<typeof slicePersonal>;
export type UiShell = ReturnType<typeof sliceUi>;
export type SectionsShell = ReturnType<typeof sliceSections>;
