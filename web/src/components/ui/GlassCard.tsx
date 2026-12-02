import type { ReactNode } from "react";
import {
   motion,
   useMotionValue,
   useSpring,
   useTransform,
   type HTMLMotionProps,
} from "motion/react";
import useLiquidGlass from "@hooks/useLiquidGlass";
import useMediaQuery from "@hooks/useMediaQuery";
import useMotionPreference from "@hooks/useMotionPreference";

interface GlassCardOwnProps {
   children: ReactNode;
}

type GlassCardProps = GlassCardOwnProps &
   Omit<HTMLMotionProps<"div">, keyof GlassCardOwnProps>;

const MAX_TILT_DEG = 4;
const TILT_SPRING = { stiffness: 200, damping: 25 };
const HOVER_CAPABLE = "(hover: hover)";
const GLASS_OPTIONS = { specular: 0.6 };

const GlassCard = ({
   children,
   className = "",
   style,
   onPointerMove,
   onPointerLeave,
   ...props
}: GlassCardProps) => {
   const { reducedMotion } = useMotionPreference();
   const glassRef = useLiquidGlass<HTMLDivElement>(GLASS_OPTIONS);
   const hoverCapable = useMediaQuery(HOVER_CAPABLE);
   const tiltEnabled = hoverCapable && !reducedMotion;

   const pointerX = useMotionValue(0);
   const pointerY = useMotionValue(0);
   const springX = useSpring(pointerX, TILT_SPRING);
   const springY = useSpring(pointerY, TILT_SPRING);
   const rotateX = useTransform(
      springY,
      [-0.5, 0.5],
      [MAX_TILT_DEG, -MAX_TILT_DEG],
   );
   const rotateY = useTransform(
      springX,
      [-0.5, 0.5],
      [-MAX_TILT_DEG, MAX_TILT_DEG],
   );

   const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (!tiltEnabled || e.pointerType !== "mouse") return;
      const rect = e.currentTarget.getBoundingClientRect();
      pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
      pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
   };

   const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      pointerX.set(0);
      pointerY.set(0);
   };

   const tiltStyle = tiltEnabled
      ? { transformPerspective: 800, rotateX, rotateY }
      : undefined;

   return (
      <motion.div
         ref={glassRef}
         className={`glass-card ${className}`}
         style={{ ...tiltStyle, ...style }}
         onPointerMove={handlePointerMove}
         onPointerLeave={handlePointerLeave}
         {...props}
      >
         {children}
      </motion.div>
   );
};

export default GlassCard;
