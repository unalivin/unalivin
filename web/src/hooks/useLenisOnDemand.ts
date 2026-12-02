import { useEffect } from "react";
import { useLenis } from "lenis/react";

const MAX_STEP = 1000 / 30;
const SETTLED_PX = 0.005;
const FINISH_STEP = 1e6;

const useLenisOnDemand = () => {
   const lenis = useLenis();

   useEffect(() => {
      if (!lenis) return;
      const root = lenis.rootElement;
      let frame = 0;
      let clock = lenis.time;
      let lastTime = 0;

      const tick = (time: number) => {
         const from = lenis.animatedScroll;
         const midRun = lastTime > 0;
         clock += lastTime ? Math.min(time - lastTime, MAX_STEP) : 1000 / 60;
         lastTime = time;
         lenis.raf(clock);
         if (
            midRun &&
            lenis.isScrolling === "smooth" &&
            Math.abs(lenis.animatedScroll - from) < SETTLED_PX
         ) {
            clock += FINISH_STEP;
            lenis.raf(clock);
         }
         frame =
            lenis.isScrolling === "smooth" ? requestAnimationFrame(tick) : 0;
         if (!frame) lastTime = 0;
      };

      const observer = new MutationObserver(() => {
         if (frame || !root.classList.contains("lenis-smooth")) return;
         frame = requestAnimationFrame(tick);
      });
      observer.observe(root, { attributes: true, attributeFilter: ["class"] });

      return () => {
         observer.disconnect();
         cancelAnimationFrame(frame);
      };
   }, [lenis]);
};

export default useLenisOnDemand;
