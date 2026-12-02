import { useEffect, type RefObject } from "react";
import {
   isSceneClockOff,
   onSceneTick,
   sceneClockReady,
} from "@utils/sceneClock";
import useMotionPreference from "./useMotionPreference";
import { watchVisibility } from "./usePauseOffscreen";

const SWEEP_TICKS = 30;

const useSceneClock = (ref: RefObject<HTMLElement | null>) => {
   const { reducedMotion } = useMotionPreference();

   useEffect(() => {
      const el = ref.current;
      if (reducedMotion || !el || isSceneClockOff()) return;

      const stepped = new Map<Animation, number>();
      let ticks = 0;
      let stopTicks: (() => void) | null = null;
      let active = false;
      let visible = false;
      let cancelled = false;

      const adopt = (now: number) => {
         for (const animation of el.getAnimations({ subtree: true })) {
            const target =
               animation.effect instanceof KeyframeEffect
                  ? animation.effect.target
                  : null;
            if (
               stepped.has(animation) ||
               !(target instanceof SVGElement) ||
               animation instanceof CSSAnimation ||
               animation.playState !== "running" ||
               animation.effect?.getTiming().iterations !== Infinity
            )
               continue;
            animation.pause();
            stepped.set(animation, now);
         }
      };

      const tick = (now: number) => {
         for (const [animation, at] of stepped) {
            if (animation.playState !== "paused") {
               stepped.delete(animation);
               continue;
            }
            animation.currentTime =
               (Number(animation.currentTime) || 0) + (now - at);
            stepped.set(animation, now);
         }
         ticks += 1;
         if (ticks % SWEEP_TICKS === 0) adopt(now);
      };

      const show = () => {
         adopt(performance.now());
         stopTicks ??= onSceneTick(tick);
      };
      const hide = () => {
         stopTicks?.();
         stopTicks = null;
      };

      const stopWatching = watchVisibility(el, "0px", (isVisible) => {
         visible = isVisible;
         if (!active) return;
         if (visible) show();
         else hide();
      });
      const mutations = new MutationObserver(() => {
         if (active && visible) adopt(performance.now());
      });
      mutations.observe(el, { childList: true, subtree: true });
      void sceneClockReady.then((on) => {
         if (!on || cancelled) return;
         active = true;
         if (visible) show();
      });

      return () => {
         cancelled = true;
         stopWatching();
         mutations.disconnect();
         hide();
         for (const animation of stepped.keys()) {
            if (animation.playState === "paused") animation.play();
         }
      };
   }, [ref, reducedMotion]);
};

export default useSceneClock;
