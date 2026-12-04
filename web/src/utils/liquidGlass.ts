import {
   buildDisplacementField,
   fieldToDataUrl,
} from "./glass/displacementField";
import { GLASS_PROFILE } from "./glass/profile";

export const GLASS_SELECTOR =
   ".glass-card, .lg-nav, .lg-pop, .lg-chip, .palette";

const SVG_NS = "http://www.w3.org/2000/svg";
const ACTIVE_CLASS = "lg-refract";
const MAX_ACTIVE = 8;
const VIEWPORT_MARGIN = "120px";
const RESIZE_DEBOUNCE_MS = 140;
const LITE_KEY = "lg-lite";
const WARMUP_MS = 1500;
const SCROLL_IDLE_MS = 400;
const SAMPLE_FRAMES = 60;
const SLOW_FRAME_MS = 34;
const SLOW_SHARE = 0.35;
const IGNORED_FRAME_MS = 250;
const REFRACTION_FILTER = "brightness(1.08) saturate(1.15)";

interface Entry {
   el: HTMLElement;
   id: string;
   filter: SVGFilterElement;
   ratio: number;
   active: boolean;
   width: number;
   height: number;
   radius: number;
   resizeTimer: number;
}

const CHANNELS = [
   { key: "r", matrix: "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0", skew: -1 },
   { key: "g", matrix: "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0", skew: 0 },
   { key: "b", matrix: "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0", skew: 1 },
] as const;

const refractionSupported = () =>
   typeof document !== "undefined" &&
   /Chrome\/\d+/.test(navigator.userAgent) &&
   typeof CSS !== "undefined" &&
   CSS.supports("backdrop-filter", "url(#a)");

const prefersLite = () => {
   if (
      globalThis.matchMedia?.("(prefers-reduced-transparency: reduce)").matches
   )
      return true;
   try {
      return sessionStorage.getItem(LITE_KEY) === "1";
   } catch {
      return false;
   }
};

const readRadius = (el: HTMLElement, width: number, height: number) => {
   const raw = getComputedStyle(el).borderTopLeftRadius || "0px";
   const value = Number.parseFloat(raw) || 0;
   const px = raw.trim().endsWith("%")
      ? (value / 100) * Math.min(width, height)
      : value;
   return Math.min(px, Math.min(width, height) / 2);
};

const filterMarkup = (
   url: string,
   width: number,
   height: number,
   scale: number,
) => {
   const channels = CHANNELS.map(({ key, matrix, skew }) => {
      const amount = scale * (1 + skew * GLASS_PROFILE.dispersion);
      return [
         `<feDisplacementMap in="SourceGraphic" in2="field" scale="${amount.toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="d${key}"/>`,
         `<feColorMatrix in="d${key}" type="matrix" values="${matrix}" result="c${key}"/>`,
      ].join("");
   }).join("");
   return [
      `<feImage href="${url}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="field"/>`,
      channels,
      `<feBlend in="cr" in2="cg" mode="screen" result="rg"/>`,
      `<feBlend in="rg" in2="cb" mode="screen"/>`,
   ].join("");
};

export const startLiquidGlass = () => {
   if (!refractionSupported() || prefersLite()) return () => undefined;

   const entries = new Map<Element, Entry>();
   const defs = document.createElementNS(SVG_NS, "defs");
   const sheet = document.createElementNS(SVG_NS, "svg");
   sheet.setAttribute("aria-hidden", "true");
   sheet.setAttribute("focusable", "false");
   sheet.style.cssText =
      "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
   sheet.append(defs);
   document.body.append(sheet);

   const startedAt = performance.now();
   let counter = 0;
   let stopped = false;
   let pointerFrame = 0;
   let pointerX = 0;
   let pointerY = 0;
   let probeFrame = 0;
   let probeIdleTimer = 0;
   let probeLast = 0;
   let probeTimes: number[] = [];

   const rebuild = (entry: Entry) => {
      const { el } = entry;
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      if (width < 2 || height < 2) return false;
      const radius = readRadius(el, width, height);
      if (
         width === entry.width &&
         height === entry.height &&
         radius === entry.radius
      )
         return true;
      const field = buildDisplacementField(
         width,
         height,
         radius,
         GLASS_PROFILE,
      );
      const url = fieldToDataUrl(field);
      if (!url) return false;
      entry.width = width;
      entry.height = height;
      entry.radius = radius;
      entry.filter.setAttribute("width", String(width));
      entry.filter.setAttribute("height", String(height));
      entry.filter.innerHTML = filterMarkup(url, width, height, field.scale);
      return true;
   };

   const activate = (entry: Entry) => {
      if (entry.active || !rebuild(entry)) return;
      entry.active = true;
      const value = `url(#${entry.id}) ${REFRACTION_FILTER}`;
      entry.el.style.setProperty("backdrop-filter", value);
      entry.el.style.setProperty("-webkit-backdrop-filter", value);
      entry.el.classList.add(ACTIVE_CLASS);
   };

   const deactivate = (entry: Entry) => {
      if (!entry.active) return;
      entry.active = false;
      entry.el.style.removeProperty("backdrop-filter");
      entry.el.style.removeProperty("-webkit-backdrop-filter");
      entry.el.classList.remove(ACTIVE_CLASS);
   };

   const reconcile = () => {
      const visible = [...entries.values()]
         .filter((entry) => entry.ratio > 0)
         .sort((a, b) => b.ratio - a.ratio)
         .slice(0, MAX_ACTIVE);
      const keep = new Set(visible);
      for (const entry of entries.values()) {
         if (!keep.has(entry)) deactivate(entry);
      }
      for (const entry of visible) activate(entry);
   };

   const visibility = new IntersectionObserver(
      (records) => {
         for (const record of records) {
            const entry = entries.get(record.target);
            if (entry) {
               entry.ratio = record.isIntersecting
                  ? Math.max(record.intersectionRatio, 0.001)
                  : 0;
            }
         }
         reconcile();
      },
      { rootMargin: VIEWPORT_MARGIN, threshold: [0, 0.25, 0.5, 0.75, 1] },
   );

   const resizing = new ResizeObserver((records) => {
      for (const record of records) {
         const entry = entries.get(record.target);
         if (!entry) continue;
         globalThis.clearTimeout(entry.resizeTimer);
         entry.resizeTimer = globalThis.setTimeout(() => {
            if (stopped || !entry.active) return;
            rebuild(entry);
         }, RESIZE_DEBOUNCE_MS);
      }
   });

   const register = (el: HTMLElement) => {
      if (entries.has(el)) return;
      const id = `lg-${counter++}`;
      const filter = document.createElementNS(SVG_NS, "filter");
      filter.setAttribute("id", id);
      filter.setAttribute("filterUnits", "userSpaceOnUse");
      filter.setAttribute("primitiveUnits", "userSpaceOnUse");
      filter.setAttribute("x", "0");
      filter.setAttribute("y", "0");
      filter.setAttribute("color-interpolation-filters", "sRGB");
      defs.append(filter);
      entries.set(el, {
         el,
         id,
         filter,
         ratio: 0,
         active: false,
         width: 0,
         height: 0,
         radius: -1,
         resizeTimer: 0,
      });
      visibility.observe(el);
      resizing.observe(el);
   };

   const unregister = (el: Element) => {
      const entry = entries.get(el);
      if (!entry) return;
      globalThis.clearTimeout(entry.resizeTimer);
      visibility.unobserve(el);
      resizing.unobserve(el);
      entry.filter.remove();
      entries.delete(el);
   };

   const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches(GLASS_SELECTOR))
         register(root);
      for (const el of root.querySelectorAll<HTMLElement>(GLASS_SELECTOR))
         register(el);
   };

   const mutations = new MutationObserver((records) => {
      for (const record of records) {
         for (const node of record.addedNodes) {
            if (node instanceof HTMLElement) scan(node);
         }
      }
      for (const el of [...entries.keys()]) {
         if (!el.isConnected) unregister(el);
      }
   });

   const paintLight = () => {
      pointerFrame = 0;
      for (const entry of entries.values()) {
         if (!entry.active) continue;
         const rect = entry.el.getBoundingClientRect();
         entry.el.style.setProperty("--lg-x", `${pointerX - rect.left}px`);
         entry.el.style.setProperty("--lg-y", `${pointerY - rect.top}px`);
      }
   };

   const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(paintLight);
   };

   const rememberLite = () => {
      try {
         sessionStorage.setItem(LITE_KEY, "1");
      } catch {
         return;
      }
   };

   const degrade = () => {
      rememberLite();
      teardown();
   };

   const sampleFrame = (now: number) => {
      probeFrame = 0;
      const delta = now - probeLast;
      probeLast = now;
      if (delta < IGNORED_FRAME_MS) probeTimes.push(delta);
      if (probeTimes.length >= SAMPLE_FRAMES) {
         const slow = probeTimes.filter((time) => time > SLOW_FRAME_MS).length;
         const share = slow / probeTimes.length;
         probeTimes = [];
         if (share > SLOW_SHARE) {
            degrade();
            return;
         }
      }
      probeFrame = requestAnimationFrame(sampleFrame);
   };

   const onScroll = () => {
      if (performance.now() - startedAt < WARMUP_MS) return;
      globalThis.clearTimeout(probeIdleTimer);
      probeIdleTimer = globalThis.setTimeout(() => {
         cancelAnimationFrame(probeFrame);
         probeFrame = 0;
         probeTimes = [];
      }, SCROLL_IDLE_MS);
      if (!probeFrame) {
         probeLast = performance.now();
         probeFrame = requestAnimationFrame(sampleFrame);
      }
   };

   function teardown() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(pointerFrame);
      cancelAnimationFrame(probeFrame);
      globalThis.clearTimeout(probeIdleTimer);
      mutations.disconnect();
      visibility.disconnect();
      resizing.disconnect();
      globalThis.removeEventListener("pointermove", onPointerMove);
      globalThis.removeEventListener("scroll", onScroll);
      for (const entry of entries.values()) {
         globalThis.clearTimeout(entry.resizeTimer);
         deactivate(entry);
      }
      entries.clear();
      sheet.remove();
   }

   scan(document.body);
   mutations.observe(document.body, { childList: true, subtree: true });
   globalThis.addEventListener("pointermove", onPointerMove, { passive: true });
   globalThis.addEventListener("scroll", onScroll, { passive: true });

   return teardown;
};
