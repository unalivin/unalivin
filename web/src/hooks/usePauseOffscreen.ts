import { useEffect, type RefObject } from "react";
import useMotionPreference from "./useMotionPreference";

export const SECTION_MARGIN = "200px 0px";

type VisibilityListener = (visible: boolean) => void;

interface Watch {
   listeners: Set<VisibilityListener>;
   visible?: boolean;
}

const observers = new Map<
   string,
   { observer: IntersectionObserver; watches: Map<Element, Watch> }
>();

const getObserver = (margin: string) => {
   let shared = observers.get(margin);
   if (!shared) {
      const watches = new Map<Element, Watch>();
      const observer = new IntersectionObserver(
         (entries) => {
            for (const { target, isIntersecting } of entries) {
               const watch = watches.get(target);
               if (!watch) continue;
               watch.visible = isIntersecting;
               for (const listener of watch.listeners) listener(isIntersecting);
            }
         },
         { rootMargin: margin },
      );
      shared = { observer, watches };
      observers.set(margin, shared);
   }
   return shared;
};

export const watchVisibility = (
   el: Element,
   margin: string,
   listener: VisibilityListener,
) => {
   const { observer, watches } = getObserver(margin);
   const known = watches.get(el);
   const watch: Watch = known ?? { listeners: new Set() };
   if (!known) {
      watches.set(el, watch);
      observer.observe(el);
   } else if (watch.visible !== undefined) {
      listener(watch.visible);
   }
   watch.listeners.add(listener);
   return () => {
      watch.listeners.delete(listener);
      if (watch.listeners.size) return;
      watches.delete(el);
      observer.unobserve(el);
   };
};

const usePauseOffscreen = (
   ref: RefObject<HTMLElement | null>,
   margin = "0px",
) => {
   const { reducedMotion } = useMotionPreference();

   useEffect(() => {
      const el = ref.current;
      if (reducedMotion || !el) return;

      const paused = new Map<Animation, number>();
      let offscreen = false;
      let frame = 0;
      let timer = 0;

      const pause = () => {
         if (!offscreen) return;
         const now = performance.now();
         for (const animation of el.getAnimations({ subtree: true })) {
            if (
               animation instanceof CSSAnimation ||
               animation instanceof CSSTransition ||
               animation.playState !== "running"
            )
               continue;
            animation.pause();
            paused.set(animation, now);
         }
      };
      const sweep = () => {
         pause();
         cancelAnimationFrame(frame);
         frame = requestAnimationFrame(() => {
            pause();
            frame = requestAnimationFrame(pause);
         });
         window.clearTimeout(timer);
         timer = window.setTimeout(pause, 400);
      };
      const resume = () => {
         const now = performance.now();
         for (const [animation, at] of paused) {
            if (animation.playState !== "paused") continue;
            if (animation.effect?.getTiming().iterations === Infinity) {
               animation.currentTime =
                  (Number(animation.currentTime) || 0) + (now - at);
            }
            animation.play();
         }
         paused.clear();
      };

      const stopWatching = watchVisibility(el, margin, (visible) => {
         offscreen = !visible;
         el.toggleAttribute("data-offscreen", offscreen);
         if (offscreen) sweep();
         else resume();
      });
      const mutations = new MutationObserver(() => {
         if (offscreen) sweep();
      });
      mutations.observe(el, { childList: true, subtree: true });

      return () => {
         stopWatching();
         mutations.disconnect();
         cancelAnimationFrame(frame);
         window.clearTimeout(timer);
         resume();
         el.removeAttribute("data-offscreen");
      };
   }, [ref, margin, reducedMotion]);
};

export default usePauseOffscreen;
