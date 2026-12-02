import { useEffect } from "react";
import { useLenis } from "lenis/react";

let lockCount = 0;
let previousOverflow = "";

export const isScrollLocked = () => lockCount > 0;

const useScrollLock = (active: boolean) => {
   const lenis = useLenis();

   useEffect(() => {
      if (!active) return;
      const root = document.documentElement;
      if (lockCount === 0) {
         previousOverflow = root.style.overflow;
         root.style.overflow = "hidden";
      }
      lockCount += 1;
      lenis?.stop();
      return () => {
         lockCount -= 1;
         if (lockCount > 0) return;
         root.style.overflow = previousOverflow;
         lenis?.start();
      };
   }, [active, lenis]);
};

export default useScrollLock;
