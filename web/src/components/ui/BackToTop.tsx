import { motion, AnimatePresence } from "motion/react";
import { ChevronUp } from "lucide-react";
import useBreakpoint from "@hooks/useBreakpoint";
import useLiquidGlass from "@hooks/useLiquidGlass";
import useMotionPreference from "@hooks/useMotionPreference";
import useScrolledPast from "@hooks/useScrolledPast";
import useSectionNavigation from "@hooks/useSectionNavigation";
import {
   LAVENDER_LIGHT,
   DURATION,
   EASING,
   GLASS_BORDER,
} from "@/constants/theme";
import { getUiCopy } from "@data/copyShell";

const SCROLL_THRESHOLD_PX = 500;
const GLASS_OPTIONS = { specular: 0.8 };

const HOVER_LIFT = { y: -2, borderColor: "rgba(157, 184, 255, 0.3)" };

const BackToTop = () => {
   const { isMobile } = useBreakpoint();
   const visible = useScrolledPast(SCROLL_THRESHOLD_PX);
   const { navigateToSection } = useSectionNavigation();
   const { reducedMotion } = useMotionPreference();
   const glassRef = useLiquidGlass<HTMLButtonElement>(GLASS_OPTIONS);
   const lift = reducedMotion ? undefined : HOVER_LIFT;

   return (
      <AnimatePresence>
         {visible && (
            <motion.button
               ref={glassRef}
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
                  border: `1px solid ${GLASS_BORDER}`,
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
