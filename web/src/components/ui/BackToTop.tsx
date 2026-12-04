import { motion, AnimatePresence } from "motion/react";
import { ChevronUp } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import useMotionPreference from "@hooks/useMotionPreference";
import useScrolledPast from "@hooks/useScrolledPast";
import useSectionNavigation from "@hooks/useSectionNavigation";
import { LAVENDER_LIGHT, DURATION, EASING } from "@/constants/theme";
import { getUiCopy } from "@data/copyShell";

const SCROLL_THRESHOLD_PX = 500;

const HOVER_LIFT = { y: -2 };

const BackToTop = () => {
   const { isMobile } = useBreakpoint();
   const visible = useScrolledPast(SCROLL_THRESHOLD_PX);
   const { navigateToSection } = useSectionNavigation();
   const { reducedMotion } = useMotionPreference();
   const lift = reducedMotion ? undefined : HOVER_LIFT;

   return (
      <AnimatePresence>
         {visible && (
            <motion.button
               className="lg-chip"
               onClick={() => navigateToSection("hero")}
               initial={{ opacity: 0, scale: 0.8, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.8, y: 20 }}
               whileHover={lift}
               whileFocus={lift}
               whileTap={{ scale: 0.9 }}
               transition={{ duration: DURATION.quick, ease: EASING.brisk }}
               style={{
                  position: "fixed",
                  bottom: isMobile ? 20 : 32,
                  right: isMobile ? 20 : 32,
                  zIndex: 30,
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  border: "1px solid transparent",
                  color: LAVENDER_LIGHT,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
               }}
               aria-label={getUiCopy().back_to_top}
            >
               <ChevronUp size={20} />
            </motion.button>
         )}
      </AnimatePresence>
   );
};

export default BackToTop;
