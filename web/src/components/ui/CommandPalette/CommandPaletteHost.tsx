import { lazy, Suspense, useEffect, useState } from "react";
import ErrorBoundary from "@components/common/ErrorBoundary";
import { isScrollLocked } from "@hooks/useScrollLock";
import { setPaletteOpen, usePaletteOpen } from "@utils/paletteState";

const CommandPalette = lazy(() => import("./CommandPalette"));

const OMIT_PALETTE = <></>;

const CommandPaletteHost = () => {
   const open = usePaletteOpen();
   const [loaded, setLoaded] = useState(false);

   useEffect(() => {
      const onKey = (event: KeyboardEvent) => {
         if (
            event.key?.toLowerCase() === "k" &&
            (event.metaKey || event.ctrlKey)
         ) {
            if (!open && isScrollLocked()) return;
            event.preventDefault();
            setPaletteOpen(!open);
         }
      };
      globalThis.addEventListener("keydown", onKey);
      return () => globalThis.removeEventListener("keydown", onKey);
   }, [open]);

   if (open && !loaded) setLoaded(true);
   if (!loaded) return null;

   return (
      <ErrorBoundary fallback={OMIT_PALETTE}>
         <Suspense fallback={null}>
            <CommandPalette open={open} />
         </Suspense>
      </ErrorBoundary>
   );
};

export default CommandPaletteHost;
