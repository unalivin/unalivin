export interface LiquidGlassOptions {
   specular?: number;
   radius?: number | null;
}

export interface LiquidGlassHandle {
   supported: boolean;
   refresh: () => void;
   destroy: () => void;
}

const DEFAULT_SPECULAR = 0.7;
const RIM_PROPERTY = "--lg-rim";
const RESIZE_DEBOUNCE_MS = 120;

let supportCache: boolean | null = null;

const detectSupport = () => {
   if (typeof document === "undefined") return false;
   const probe = document.createElement("canvas").getContext("2d");
   return typeof probe?.roundRect === "function";
};

export const isLiquidGlassSupported = () => {
   supportCache ??= detectSupport();
   return supportCache;
};

const resolveRadius = (
   el: HTMLElement,
   w: number,
   h: number,
   override: number | null,
) => {
   if (override != null) return override;
   const raw = getComputedStyle(el).borderTopLeftRadius || "0px";
   const value = Number.parseFloat(raw) || 0;
   return raw.trim().endsWith("%") ? (value / 100) * Math.min(w, h) : value;
};

const drawRim = (w: number, h: number, radius: number, intensity: number) => {
   const canvas = document.createElement("canvas");
   canvas.width = w;
   canvas.height = h;
   const ctx = canvas.getContext("2d");
   if (!ctx) return "";
   const gradient = ctx.createLinearGradient(0, 0, w, h);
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
         w - inset * 2,
         h - inset * 2,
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

const liquidGlass = (
   el: HTMLElement,
   options: LiquidGlassOptions = {},
): LiquidGlassHandle => {
   if (!isLiquidGlassSupported()) {
      return { supported: false, refresh: () => {}, destroy: () => {} };
   }
   const specular = options.specular ?? DEFAULT_SPECULAR;
   const radiusOverride = options.radius ?? null;

   const refresh = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) return;
      const radius = resolveRadius(el, w, h, radiusOverride);
      el.style.setProperty(
         RIM_PROPERTY,
         `url(${drawRim(w, h, radius, specular)})`,
      );
   };

   refresh();
   el.classList.add("lg-active");

   let timer: number | undefined;
   const observer = new ResizeObserver(() => {
      globalThis.clearTimeout(timer);
      timer = globalThis.setTimeout(refresh, RESIZE_DEBOUNCE_MS);
   });
   observer.observe(el);

   return {
      supported: true,
      refresh,
      destroy: () => {
         observer.disconnect();
         globalThis.clearTimeout(timer);
         el.style.removeProperty(RIM_PROPERTY);
         el.classList.remove("lg-active");
      },
   };
};

export default liquidGlass;
