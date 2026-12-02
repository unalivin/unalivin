import { useEffect, useRef, useState } from "react";

export type CopyResult = "copied" | "failed";
export type CopyState = "idle" | CopyResult;

const useCopyFeedback = (
   resetMs = 1600,
   onIdle?: (ended: CopyResult) => void,
) => {
   const [state, setState] = useState<CopyState>("idle");
   const resetRef = useRef<ReturnType<typeof setTimeout> | undefined>(
      undefined,
   );
   useEffect(() => () => clearTimeout(resetRef.current), []);

   const copy = async (text: string): Promise<CopyResult> => {
      let result: CopyResult = "copied";
      try {
         await navigator.clipboard.writeText(text);
      } catch {
         result = "failed";
      }
      setState(result);
      clearTimeout(resetRef.current);
      resetRef.current = setTimeout(() => {
         setState("idle");
         onIdle?.(result);
      }, resetMs);
      return result;
   };

   return { state, copy };
};

export default useCopyFeedback;
