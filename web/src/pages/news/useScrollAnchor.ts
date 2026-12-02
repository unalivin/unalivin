import { useCallback, useLayoutEffect, useRef } from "react";
import { useLenis } from "lenis/react";

const NAV_OFFSET = 64;

interface Anchor {
   el: HTMLElement;
   top: number;
}

const useScrollAnchor = (sectionId: string) => {
   const lenis = useLenis();
   const anchorRef = useRef<Anchor | null>(null);

   const hold = useCallback((el: HTMLElement) => {
      anchorRef.current = { el, top: el.getBoundingClientRect().top };
   }, []);

   useLayoutEffect(() => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      anchorRef.current = null;

      const scrollTo = (top: number) => {
         if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
         else globalThis.scrollTo({ top, behavior: "instant" });
      };
      const delta = anchor.el.isConnected
         ? anchor.el.getBoundingClientRect().top - anchor.top
         : Number.NaN;
      const target = globalThis.scrollY + delta;
      if (target >= 0) {
         if (Math.abs(delta) >= 1) scrollTo(target);
         return;
      }
      const section = document.getElementById(sectionId);
      if (section) {
         scrollTo(
            section.getBoundingClientRect().top +
               globalThis.scrollY -
               NAV_OFFSET,
         );
      }
   });

   return hold;
};

export default useScrollAnchor;
