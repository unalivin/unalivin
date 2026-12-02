import { motion } from "motion/react";
import type { ContentSectionId } from "@/constants/sections";
import useMotionPreference from "@hooks/useMotionPreference";
import MakerMark from "./MakerMark";

const Mascot = ({ sectionId }: { sectionId: ContentSectionId }) => {
   const { reducedMotion } = useMotionPreference();
   return (
      <motion.span
         aria-hidden="true"
         className="mascot-perch"
         data-section={sectionId}
         whileHover={reducedMotion ? undefined : { scale: 1.1 }}
      >
         <MakerMark size={24} />
      </motion.span>
   );
};
export default Mascot;
