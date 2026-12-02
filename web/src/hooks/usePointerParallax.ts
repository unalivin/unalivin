import { useEffect, type RefObject } from "react";
import { useMotionValue, useSpring } from "motion/react";

const PARALLAX_SPRING = { stiffness: 40, damping: 20 };

interface PointerParallaxOptions {
   host?: RefObject<HTMLElement | null>;
   enabled?: boolean;
}

const usePointerParallax = ({
   host,
   enabled = true,
}: PointerParallaxOptions = {}) => {
   const pointerX = useMotionValue(0);
   const pointerY = useMotionValue(0);
   const x = useSpring(pointerX, PARALLAX_SPRING);
   const y = useSpring(pointerY, PARALLAX_SPRING);

   useEffect(() => {
      if (!enabled) return;
      const target = host ? host.current : document.documentElement;
      if (!target) return;

      const onMove = (event: PointerEvent) => {
         pointerX.set((event.clientX / globalThis.innerWidth) * 2 - 1);
         pointerY.set((event.clientY / globalThis.innerHeight) * 2 - 1);
      };
      const onLeave = () => {
         pointerX.set(0);
         pointerY.set(0);
      };

      target.addEventListener("pointermove", onMove, { passive: true });
      target.addEventListener("pointerleave", onLeave);
      return () => {
         target.removeEventListener("pointermove", onMove);
         target.removeEventListener("pointerleave", onLeave);
      };
   }, [host, enabled, pointerX, pointerY]);

   return { x, y };
};

export default usePointerParallax;
