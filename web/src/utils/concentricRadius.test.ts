import { describe, expect, it } from "vitest";
import { concentricRadius } from "./concentricRadius";

describe("concentricRadius", () => {
   it("shares the corner centre while the gap is small", () => {
      expect(concentricRadius(12, 0, 15)).toBe(12);
      expect(concentricRadius(12, 4, 15)).toBe(8);
      expect(concentricRadius(12, 6, 15)).toBe(6);
   });

   it("holds half the outer radius until the gap equals the outer radius", () => {
      expect(concentricRadius(12, 9, 15)).toBe(6);
      expect(concentricRadius(12, 12, 15)).toBe(6);
   });

   it("grows back to the element's own radius over one more radius", () => {
      expect(concentricRadius(12, 18, 15)).toBe(10.5);
      expect(concentricRadius(12, 24, 15)).toBe(15);
      expect(concentricRadius(12, 40, 15)).toBe(15);
   });
});
