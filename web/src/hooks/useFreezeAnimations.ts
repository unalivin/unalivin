import { useEffect, type RefObject } from "react";
import useMotionPreference from "./useMotionPreference";

const useFreezeAnimations = (ref: RefObject<HTMLElement | null>) => {
   const { reducedMotion } = useMotionPreference();

   useEffect(() => {
      const el = ref.current;
      if (!reducedMotion || !el) return;

      const freeze = () => {
         for (const animation of el.getAnimations({ subtree: true })) {
            animation.pause();
            animation.currentTime = 0;
         }
      };

      let frame = 0;
      let timer = 0;
      const sweep = () => {
         freeze();
         cancelAnimationFrame(frame);
         frame = requestAnimationFrame(() => {
            freeze();
            frame = requestAnimationFrame(freeze);
         });
         window.clearTimeout(timer);
         timer = window.setTimeout(freeze, 400);
      };

      sweep();
      const observer = new MutationObserver(sweep);
      observer.observe(el, { childList: true, subtree: true });

      return () => {
         observer.disconnect();
         cancelAnimationFrame(frame);
         window.clearTimeout(timer);
      };
   }, [ref, reducedMotion]);
};

export default useFreezeAnimations;
