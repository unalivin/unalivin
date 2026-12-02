import { useRef } from "react";
import { motion } from "motion/react";
import usePointerLook from "@hooks/usePointerLook";
import useMotionPreference from "@hooks/useMotionPreference";
import RobotArt from "./RobotArt";

const FaceMark = ({ size }: { size: number }) => {
   const ref = useRef<HTMLDivElement>(null);
   const look = usePointerLook(ref, 4, 5);
   const { reducedMotion } = useMotionPreference();
   return (
      <div
         ref={ref}
         className="face-mark"
         style={{ width: size, height: size }}
         aria-hidden="true"
      >
         <motion.div
            style={{
               width: size,
               height: size,
               x: look.x,
               y: look.y,
               rotate: look.rotate,
               display: "grid",
               placeItems: "center",
               background: "#262626",
               borderRadius: "50%",
               padding: size * 0.1,
            }}
            whileHover={reducedMotion ? undefined : { scale: 1.06 }}
            whileTap={reducedMotion ? undefined : { scale: 0.94 }}
         >
            <RobotArt />
         </motion.div>
      </div>
   );
};
export default FaceMark;
