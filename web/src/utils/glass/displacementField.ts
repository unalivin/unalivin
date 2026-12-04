import type { GlassProfile } from "./profile";

export interface DisplacementField {
   width: number;
   height: number;
   data: Uint8ClampedArray<ArrayBuffer>;
   scale: number;
}

const MAX_FIELD_PIXELS = 160_000;
const MIN_RIM = 4;
const RIM_LIMIT = 0.9;
const NORMAL_RADIUS_FACTOR = 1.2;
const ZOOM_REACH_PX = 160;
const FOLD_FREE_GAIN = 0.25;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const boxDistance = (
   x: number,
   y: number,
   halfWidth: number,
   halfHeight: number,
   radius: number,
) => {
   const qx = Math.abs(x) - halfWidth + radius;
   const qy = Math.abs(y) - halfHeight + radius;
   return (
      Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
      Math.min(Math.max(qx, qy), 0) -
      radius
   );
};

export const fieldResolution = (width: number, height: number) => {
   const area = Math.max(width * height, 1);
   const step = Math.max(1, Math.ceil(Math.sqrt(area / MAX_FIELD_PIXELS)));
   return {
      width: Math.max(1, Math.ceil(width / step)),
      height: Math.max(1, Math.ceil(height / step)),
      step,
   };
};

export const buildDisplacementField = (
   width: number,
   height: number,
   radius: number,
   profile: GlassProfile,
): DisplacementField => {
   const {
      width: fieldWidth,
      height: fieldHeight,
      step,
   } = fieldResolution(width, height);
   const halfWidth = width / 2;
   const halfHeight = height / 2;
   const shortHalf = Math.min(halfWidth, halfHeight);
   const cornerRadius = Math.min(Math.max(radius, 0), shortHalf);
   const rim = Math.max(MIN_RIM, Math.min(profile.rim, shortHalf * RIM_LIMIT));
   const softRadius = Math.min(
      Math.max(cornerRadius, rim * NORMAL_RADIUS_FACTOR),
      shortHalf,
   );
   const pull =
      (1 - 1 / profile.zoom) *
      Math.min(1, ZOOM_REACH_PX / Math.max(halfWidth, halfHeight));

   const offsets = new Float32Array(fieldWidth * fieldHeight * 2);
   let reach = 0;

   for (let row = 0; row < fieldHeight; row++) {
      for (let column = 0; column < fieldWidth; column++) {
         const x = (column + 0.5) * step - halfWidth;
         const y = (row + 0.5) * step - halfHeight;
         const depth = -boxDistance(x, y, halfWidth, halfHeight, cornerRadius);
         if (depth <= 0) continue;

         const t = clamp01(depth / rim);
         const lens = (1 - t) * (1 - t);
         const nx =
            boxDistance(x + 1, y, halfWidth, halfHeight, softRadius) -
            boxDistance(x - 1, y, halfWidth, halfHeight, softRadius);
         const ny =
            boxDistance(x, y + 1, halfWidth, halfHeight, softRadius) -
            boxDistance(x, y - 1, halfWidth, halfHeight, softRadius);
         const length = Math.hypot(nx, ny) || 1;
         const bend = lens * rim * profile.bend * FOLD_FREE_GAIN;
         const dx = (-nx / length) * bend - x * pull;
         const dy = (-ny / length) * bend - y * pull;

         const index = (row * fieldWidth + column) * 2;
         offsets[index] = dx;
         offsets[index + 1] = dy;
         reach = Math.max(reach, Math.abs(dx), Math.abs(dy));
      }
   }

   const scale = Math.max(reach * 2, 1);
   const data = new Uint8ClampedArray(fieldWidth * fieldHeight * 4);
   for (let i = 0; i < fieldWidth * fieldHeight; i++) {
      data[i * 4] = Math.round(255 * (0.5 + offsets[i * 2] / scale));
      data[i * 4 + 1] = Math.round(255 * (0.5 + offsets[i * 2 + 1] / scale));
      data[i * 4 + 2] = 128;
      data[i * 4 + 3] = 255;
   }

   return { width: fieldWidth, height: fieldHeight, data, scale };
};

export const fieldToDataUrl = (field: DisplacementField) => {
   const canvas = document.createElement("canvas");
   canvas.width = field.width;
   canvas.height = field.height;
   const context = canvas.getContext("2d");
   if (!context) return null;
   context.putImageData(
      new ImageData(field.data, field.width, field.height),
      0,
      0,
   );
   return canvas.toDataURL("image/png");
};
