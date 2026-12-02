import { useEffect, useState } from "react";

const useScrolledPast = (threshold: number): boolean => {
   const [past, setPast] = useState(
      () => globalThis.window != null && window.scrollY > threshold,
   );

   useEffect(() => {
      const onScroll = () => setPast(window.scrollY > threshold);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
   }, [threshold]);

   return past;
};

export default useScrolledPast;
