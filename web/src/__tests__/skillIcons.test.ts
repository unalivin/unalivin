import { describe, expect, it } from "vitest";
import { getSkillIcon, getSkillIconNames } from "@utils/skillIcons";
import skills from "../../data/skills.json";

const META_KEYS = new Set(["hero_stack", "categories"]);

const skillNames = [
   ...new Set(
      Object.entries(skills)
         .filter(([key, list]) => !META_KEYS.has(key) && Array.isArray(list))
         .flatMap(([, list]) => list as string[]),
   ),
];

describe("skill icon registry", () => {
   it("gives every skill in skills.json a glyph and a hex colour", () => {
      for (const name of skillNames) {
         const icon = getSkillIcon(name);
         expect(icon, name).toBeDefined();
         expect(["function", "object"], name).toContain(typeof icon?.Icon);
         expect(icon?.color, name).toMatch(/^#[\da-f]{6}$/i);
      }
   });

   it("keeps registry names unique", () => {
      const names = getSkillIconNames();
      expect(new Set(names).size).toBe(names.length);
   });

   it("resolves every hero_stack name to its own glyph", () => {
      const glyphs = new Set(
         skills.hero_stack.map((name) => getSkillIcon(name)?.Icon),
      );
      expect(glyphs.has(undefined)).toBe(false);
      expect(glyphs.size).toBe(skills.hero_stack.length);
   });

   it("resolves every listed language", () => {
      for (const language of skills.languages as string[])
         expect(getSkillIcon(language)).toBeDefined();
   });
});
