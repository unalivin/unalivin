import { describe, expect, it } from "vitest";
import { buildDisplacementField, fieldResolution } from "./displacementField";
import { GLASS_PROFILE } from "./profile";

const channels = (
   field: ReturnType<typeof buildDisplacementField>,
   column: number,
   row: number,
) => {
   const index = (row * field.width + column) * 4;
   return { x: field.data[index], y: field.data[index + 1] };
};

describe("buildDisplacementField", () => {
   const field = buildDisplacementField(300, 200, 20, GLASS_PROFILE);

   it("leaves the middle of the glass untouched", () => {
      const { x, y } = channels(field, 150, 100);
      expect(Math.abs(x - 127.5)).toBeLessThanOrEqual(1);
      expect(Math.abs(y - 127.5)).toBeLessThanOrEqual(1);
   });

   it("pulls each edge towards the inside", () => {
      expect(channels(field, 2, 100).x).toBeGreaterThan(160);
      expect(channels(field, 297, 100).x).toBeLessThan(95);
      expect(channels(field, 150, 2).y).toBeGreaterThan(160);
      expect(channels(field, 150, 197).y).toBeLessThan(95);
   });

   it("fills every pixel opaque and uses a usable scale", () => {
      expect(field.scale).toBeGreaterThan(1);
      let opaque = 0;
      for (let i = 0; i < field.data.length; i += 4) {
         if (field.data[i + 3] === 255) opaque += 1;
      }
      expect(opaque).toBe(field.width * field.height);
   });
});

describe("fieldResolution", () => {
   it("keeps small elements at full resolution", () => {
      expect(fieldResolution(300, 200)).toEqual({
         width: 300,
         height: 200,
         step: 1,
      });
   });

   it("caps the pixel count of large elements", () => {
      const { width, height } = fieldResolution(1600, 900);
      expect(width * height).toBeLessThan(170_000);
   });
});
