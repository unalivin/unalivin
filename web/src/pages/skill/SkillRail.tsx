import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { motion } from "motion/react";
import useMediaQuery from "@hooks/useMediaQuery";
import usePauseOffscreen from "@hooks/usePauseOffscreen";
import { fadeInUp } from "@utils/animations";
import { getSkillLink } from "@data/skillLinks";
import { MEDIA_QUERIES } from "@/constants/theme";
import SkillChip from "./SkillChip";
import { CHIP_LIFT, CHIP_SIZES } from "./skillChipStyles";
import "@pages/achievement/badge-rail.css";

interface SkillRailProps {
   items: string[];
   reverse?: boolean;
   small?: boolean;
}

const MIN_CHIPS_PER_COPY = 12;
const PX_PER_SECOND = 40;
const SECONDS_PER_CHIP = 3;

const SkillRail = ({
   items,
   reverse = false,
   small = false,
}: Readonly<SkillRailProps>) => {
   const canHover = useMediaQuery(MEDIA_QUERIES.hover);
   const railRef = useRef<HTMLDivElement>(null);
   const trackRef = useRef<HTMLDivElement>(null);
   usePauseOffscreen(railRef);

   useLayoutEffect(() => {
      const rail = railRef.current;
      const track = trackRef.current;
      if (!rail || !track) return;
      const apply = () => {
         const copyWidth = track.scrollWidth / 2;
         if (copyWidth > 0) {
            rail.style.setProperty(
               "--rail-duration",
               `${(copyWidth / PX_PER_SECOND).toFixed(1)}s`,
            );
         }
      };
      apply();
      const observer = new ResizeObserver(apply);
      observer.observe(track);
      return () => observer.disconnect();
   }, []);

   const repeats = Math.max(1, Math.ceil(MIN_CHIPS_PER_COPY / items.length));
   const copy = Array.from({ length: repeats }, (_, round) =>
      items.map((name) => ({ name, key: `${round}:${name}` })),
   ).flat();

   const railStyle = {
      "--rail-duration": `${copy.length * SECONDS_PER_CHIP}s`,
      "--rail-gap": `${(small ? CHIP_SIZES.small : CHIP_SIZES.regular).columnGap}px`,
   } as CSSProperties;

   const renderCopy = (half: string) => (
      <div className="badge-rail__group skill-rail__group">
         {copy.map(({ name, key }) => (
            <SkillChip
               key={`${half}:${key}`}
               name={name}
               small={small}
               hover={canHover ? CHIP_LIFT : undefined}
               focusable={false}
            />
         ))}
      </div>
   );

   return (
      <motion.div
         ref={railRef}
         variants={fadeInUp}
         className={`badge-rail skill-rail${reverse ? " skill-rail--reverse" : ""}`}
         style={railStyle}
      >
         <ul className="sr-only">
            {items.map((name) => (
               <li key={name}>
                  {getSkillLink(name) ? (
                     <a
                        href={getSkillLink(name)}
                        target="_blank"
                        rel="noopener noreferrer"
                     >
                        {name}
                     </a>
                  ) : (
                     name
                  )}
               </li>
            ))}
         </ul>
         <div ref={trackRef} className="badge-rail__track" aria-hidden="true">
            {renderCopy("a")}
            {renderCopy("b")}
         </div>
      </motion.div>
   );
};

export default SkillRail;
