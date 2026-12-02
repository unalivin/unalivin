import { lazy, Suspense, useRef } from "react";
import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import ErrorBoundary from "@components/common/ErrorBoundary";
import { MEDIA_QUERIES } from "@/constants/theme";
import { getUiCopy } from "@data/copyShell";
import useMediaQuery from "@hooks/useMediaQuery";
import useSectionNavigation from "@hooks/useSectionNavigation";
import usePauseOffscreen, { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import HeroContent from "./HeroContent";

const HeroStackField = lazy(() => import("./HeroStackField"));
const COPY = getUiCopy().hero;

const OMIT_FIELD = <></>;

const Hero = () => {
   const sectionRef = useRef<HTMLElement>(null);
   const { navigateToSection } = useSectionNavigation();
   const wide = useMediaQuery(MEDIA_QUERIES.wide);
   usePauseOffscreen(sectionRef, SECTION_MARGIN);

   return (
      <section
         ref={sectionRef}
         id="hero"
         tabIndex={-1}
         className="relative min-h-dvh overflow-hidden flex items-start md:items-center justify-center"
      >
         <HeroContent />

         {!wide && (
            <ErrorBoundary fallback={OMIT_FIELD}>
               <Suspense fallback={null}>
                  <HeroStackField hostRef={sectionRef} />
               </Suspense>
            </ErrorBoundary>
         )}

         <motion.button
            onClick={() => navigateToSection("about")}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            aria-label={COPY.scroll_label}
         >
            <span className="text-xs font-mono tracking-widest uppercase">
               {COPY.scroll}
            </span>
            <ChevronDown className="w-5 h-5 animate-scroll-hint" />
         </motion.button>
      </section>
   );
};

export default Hero;
