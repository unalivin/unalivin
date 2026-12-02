import {
   createGlassRenderer,
   type GlassFrame,
   type GlassRenderer,
} from "./glass/renderer";
import { drawFallbackRim, supportsRoundRect } from "./glass/fallbackRim";

export type GlassEdge = "top" | "right" | "bottom" | "left";

export interface LiquidGlassOptions {
   specular?: number;
   radius?: number | null;
   open?: readonly GlassEdge[];
}

export interface LiquidGlassHandle {
   supported: boolean;
   refresh: () => void;
   destroy: () => void;
}

export const GLASS_PROFILE = {
   bend: 2,
   rim: 45,
   dispersion: 0.15,
   zoom: 1.15,
} as const;

const DEFAULT_SPECULAR = 0.9;
const MAX_PIXEL_RATIO = 1.5;
const OPEN_EXTENT = 600;
const LIGHT_STEP_PX = 6;
const FRAME_INTERVAL_MS = 33;
const RESIZE_DEBOUNCE_MS = 120;
const RIM_PROPERTY = "--lg-rim";
const DEFAULT_LIGHT = [0.3, 0.2] as const;

interface Entry {
   el: HTMLElement;
   canvas: HTMLCanvasElement;
   context: ImageBitmapRenderingContext;
   specular: number;
   radius: number | null;
   extend: readonly [number, number, number, number];
   visible: boolean;
   dirty: boolean;
   lastLight: readonly [number, number];
}

const entries = new Set<Entry>();
const pointer = { x: 0, y: 0, active: false };

let renderer: GlassRenderer | null | undefined;
let frameRequest = 0;
let lastFrameAt = 0;
let listening = false;
let observer: IntersectionObserver | undefined;

const getRenderer = () => {
   if (renderer === undefined && typeof document !== "undefined") {
      renderer = createGlassRenderer();
   }
   return renderer ?? null;
};

export const isLiquidGlassSupported = () =>
   getRenderer() !== null || supportsRoundRect();

const resolveRadius = (el: HTMLElement, override: number | null) => {
   if (override !== null) return override;
   const raw = getComputedStyle(el).borderTopLeftRadius || "0px";
   const value = Number.parseFloat(raw) || 0;
   return raw.trim().endsWith("%")
      ? (value / 100) * Math.min(el.offsetWidth, el.offsetHeight)
      : value;
};

const extendFor = (open: readonly GlassEdge[]) =>
   (["top", "right", "bottom", "left"] as const).map((edge) =>
      open.includes(edge) ? OPEN_EXTENT : 0,
   ) as unknown as readonly [number, number, number, number];

const lightFor = (entry: Entry, width: number, height: number) => {
   if (!pointer.active) {
      return [width * DEFAULT_LIGHT[0], height * DEFAULT_LIGHT[1]] as const;
   }
   const rect = entry.el.getBoundingClientRect();
   return [pointer.x - rect.left, pointer.y - rect.top] as const;
};

const paint = (entry: Entry, active: GlassRenderer) => {
   const width = entry.el.offsetWidth;
   const height = entry.el.offsetHeight;
   if (!width || !height) return;
   const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
   const light = lightFor(entry, width, height);
   const frame: GlassFrame = {
      width,
      height,
      pixelRatio,
      radius: resolveRadius(entry.el, entry.radius),
      extend: entry.extend,
      light,
      shine: entry.specular,
      ...GLASS_PROFILE,
   };
   active.draw(frame, entry.context);
   entry.lastLight = light;
   entry.dirty = false;
};

const flush = (now: number) => {
   frameRequest = 0;
   const active = getRenderer();
   if (!active) return;
   if (now - lastFrameAt < FRAME_INTERVAL_MS) {
      frameRequest = requestAnimationFrame(flush);
      return;
   }
   lastFrameAt = now;
   for (const entry of entries) {
      if (!entry.visible) continue;
      const light = lightFor(
         entry,
         entry.el.offsetWidth,
         entry.el.offsetHeight,
      );
      const moved =
         Math.abs(light[0] - entry.lastLight[0]) +
            Math.abs(light[1] - entry.lastLight[1]) >
         LIGHT_STEP_PX;
      if (entry.dirty || (pointer.active && moved)) paint(entry, active);
   }
};

const schedule = () => {
   if (!frameRequest) frameRequest = requestAnimationFrame(flush);
};

const onPointerMove = (event: PointerEvent) => {
   pointer.x = event.clientX;
   pointer.y = event.clientY;
   pointer.active = true;
   schedule();
};

const onVisibility = (records: IntersectionObserverEntry[]) => {
   for (const record of records) {
      for (const entry of entries) {
         if (entry.el !== record.target) continue;
         entry.visible = record.isIntersecting;
         entry.dirty ||= record.isIntersecting;
      }
   }
   schedule();
};

const listen = () => {
   if (listening) return;
   listening = true;
   observer = new IntersectionObserver(onVisibility, { rootMargin: "120px" });
   addEventListener("pointermove", onPointerMove, { passive: true });
};

const unlisten = () => {
   if (!listening || entries.size) return;
   listening = false;
   observer?.disconnect();
   observer = undefined;
   removeEventListener("pointermove", onPointerMove);
   cancelAnimationFrame(frameRequest);
   frameRequest = 0;
};

const attachCanvas = (el: HTMLElement) => {
   if (getComputedStyle(el).position === "static")
      el.style.position = "relative";
   const canvas = document.createElement("canvas");
   canvas.className = "lg-canvas";
   canvas.setAttribute("aria-hidden", "true");
   el.append(canvas);
   return canvas;
};

const mountCanvas = (
   el: HTMLElement,
   options: LiquidGlassOptions,
   active: GlassRenderer,
): LiquidGlassHandle => {
   const canvas = attachCanvas(el);
   const context = canvas.getContext("bitmaprenderer");
   if (!context) {
      canvas.remove();
      return { supported: false, refresh: () => {}, destroy: () => {} };
   }
   const entry: Entry = {
      el,
      canvas,
      context,
      specular: options.specular ?? DEFAULT_SPECULAR,
      radius: options.radius ?? null,
      extend: extendFor(options.open ?? []),
      visible: false,
      dirty: true,
      lastLight: [0, 0],
   };
   entries.add(entry);
   listen();
   observer?.observe(el);
   el.classList.add("lg-active");

   const refresh = () => {
      entry.dirty = true;
      schedule();
   };
   const resize = new ResizeObserver(refresh);
   resize.observe(el);
   paint(entry, active);

   return {
      supported: true,
      refresh,
      destroy: () => {
         resize.disconnect();
         observer?.unobserve(el);
         entries.delete(entry);
         canvas.remove();
         el.classList.remove("lg-active");
         unlisten();
      },
   };
};

const mountFallback = (
   el: HTMLElement,
   options: LiquidGlassOptions,
): LiquidGlassHandle => {
   const specular = options.specular ?? DEFAULT_SPECULAR;
   const refresh = () => {
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      if (!width || !height) return;
      const radius = resolveRadius(el, options.radius ?? null);
      el.style.setProperty(
         RIM_PROPERTY,
         `url(${drawFallbackRim(width, height, radius, specular)})`,
      );
   };
   refresh();
   el.classList.add("lg-active", "lg-rim-2d");

   let timer: number | undefined;
   const resize = new ResizeObserver(() => {
      globalThis.clearTimeout(timer);
      timer = globalThis.setTimeout(refresh, RESIZE_DEBOUNCE_MS);
   });
   resize.observe(el);

   return {
      supported: true,
      refresh,
      destroy: () => {
         resize.disconnect();
         globalThis.clearTimeout(timer);
         el.style.removeProperty(RIM_PROPERTY);
         el.classList.remove("lg-active", "lg-rim-2d");
      },
   };
};

const liquidGlass = (
   el: HTMLElement,
   options: LiquidGlassOptions = {},
): LiquidGlassHandle => {
   const active = getRenderer();
   if (active) return mountCanvas(el, options, active);
   if (supportsRoundRect()) return mountFallback(el, options);
   return { supported: false, refresh: () => {}, destroy: () => {} };
};

export default liquidGlass;
