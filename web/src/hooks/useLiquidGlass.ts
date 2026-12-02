import { useEffect, useState } from "react";
import liquidGlass, { type LiquidGlassOptions } from "@utils/liquidGlass";
import useMotionPreference from "./useMotionPreference";

const useLiquidGlass = <T extends HTMLElement>(
   options: LiquidGlassOptions = {},
   enabled = true,
) => {
   const { reducedMotion } = useMotionPreference();
   const [node, setNode] = useState<T | null>(null);
   const { specular, radius, open } = options;

   useEffect(() => {
      if (!node || !enabled || reducedMotion) return;
      const glass = liquidGlass(node, { specular, radius, open });
      return () => glass.destroy();
   }, [node, enabled, reducedMotion, specular, radius, open]);

   return setNode;
};

export default useLiquidGlass;
