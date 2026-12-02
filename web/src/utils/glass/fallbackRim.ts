export const supportsRoundRect = () =>
   typeof document !== "undefined" &&
   typeof document.createElement("canvas").getContext("2d")?.roundRect ===
      "function";

export const drawFallbackRim = (
   width: number,
   height: number,
   radius: number,
   intensity: number,
) => {
   const canvas = document.createElement("canvas");
   canvas.width = width;
   canvas.height = height;
   const ctx = canvas.getContext("2d");
   if (!ctx) return "";
   const gradient = ctx.createLinearGradient(0, 0, width, height);
   gradient.addColorStop(0, `rgba(255,255,255,${intensity})`);
   gradient.addColorStop(0.22, `rgba(255,255,255,${intensity * 0.22})`);
   gradient.addColorStop(0.5, `rgba(255,255,255,${intensity * 0.06})`);
   gradient.addColorStop(0.78, `rgba(255,255,255,${intensity * 0.22})`);
   gradient.addColorStop(1, `rgba(255,255,255,${intensity * 0.7})`);
   const trace = (inset: number) => {
      ctx.beginPath();
      ctx.roundRect(
         inset,
         inset,
         width - inset * 2,
         height - inset * 2,
         Math.max(radius - inset, 1),
      );
   };
   ctx.strokeStyle = gradient;
   ctx.filter = "blur(2.5px)";
   ctx.globalAlpha = 0.35;
   ctx.lineWidth = 5;
   trace(2.5);
   ctx.stroke();
   ctx.filter = "none";
   ctx.globalAlpha = 1;
   ctx.lineWidth = 1.25;
   trace(0.75);
   ctx.stroke();
   return canvas.toDataURL();
};
