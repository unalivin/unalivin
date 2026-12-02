import type { CSSProperties } from "react";
import {
   motion,
   type TargetAndTransition,
   type Transition,
} from "motion/react";
import { getSocialProfiles, getUiCopy, newTabLabel } from "@data/copyShell";
import { fillTemplate } from "@utils/fillTemplate";
import ICON_MAP from "@utils/iconMap";
import useMotionPreference from "@hooks/useMotionPreference";

interface SocialTilesProps {
   tileStyle: CSSProperties;
   hover: TargetAndTransition;
   tap: TargetAndTransition;
   transition: Transition;
   iconSize: number;
}

const SocialTiles = ({
   tileStyle,
   hover,
   tap,
   transition,
   iconSize,
}: SocialTilesProps) => {
   const { reducedMotion } = useMotionPreference();
   const hoverTarget = reducedMotion ? undefined : hover;

   return getSocialProfiles().map((profile) => {
      const IconComponent = ICON_MAP[profile.icon];
      if (!IconComponent) return null;
      return (
         <motion.a
            key={profile.id}
            href={profile.link}
            target="_blank"
            rel="noopener noreferrer"
            style={tileStyle}
            whileHover={hoverTarget}
            whileFocus={hoverTarget}
            whileTap={tap}
            transition={transition}
            aria-label={newTabLabel(
               fillTemplate(getUiCopy().profile_label, {
                  name: profile.name,
               }),
            )}
         >
            <IconComponent size={iconSize} aria-hidden="true" />
         </motion.a>
      );
   });
};

export default SocialTiles;
