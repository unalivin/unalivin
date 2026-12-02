import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "motion/react";
import useMotionPreference from "@hooks/useMotionPreference";
import RobotArt from "./RobotArt";
import styles from "./MakerMark.module.css";

interface MakerMarkProps {
   size?: CSSProperties["width"];
   animated?: boolean;
}

const MakerArtwork = () => <RobotArt />;

const AnimatedMaker = ({ size }: Pick<MakerMarkProps, "size">) => {
   const ref = useRef<HTMLSpanElement>(null);
   const inView = useInView(ref, { amount: 0.5 });
   const { reducedMotion } = useMotionPreference();
   const [pageVisible, setPageVisible] = useState(
      () => typeof document === "undefined" || !document.hidden,
   );

   useEffect(() => {
      const syncVisibility = () => setPageVisible(!document.hidden);
      document.addEventListener("visibilitychange", syncVisibility);
      return () =>
         document.removeEventListener("visibilitychange", syncVisibility);
   }, []);

   return (
      <span
         ref={ref}
         className={styles.mark}
         style={{ width: size, height: size }}
         data-animated={!reducedMotion}
         data-active={inView && pageVisible}
         aria-hidden="true"
      >
         <MakerArtwork />
      </span>
   );
};

const MakerMark = ({ size = 36, animated = false }: MakerMarkProps) =>
   animated ? (
      <AnimatedMaker size={size} />
   ) : (
      <span
         className={styles.mark}
         style={{ width: size, height: size }}
         aria-hidden="true"
      >
         <MakerArtwork />
      </span>
   );

export default MakerMark;
