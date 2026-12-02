import { motion } from "motion/react";
import { BookOpen } from "lucide-react";
import type { LearningBadge } from "@/types";
import { getSectionCopy } from "@data/sections";
import { fadeInUp, VIEWPORT_MARGIN } from "@utils/animations";
import { LAVENDER_SOFT } from "@/constants/theme";
import useBreakpoint from "@hooks/useBreakpoint";
import useMotionPreference from "@hooks/useMotionPreference";
import BadgeRail from "./BadgeRail";
import RailBadge from "./RailBadge";

interface BadgesSectionProps {
   badges: LearningBadge[];
}

const BADGE_SIZE = 88;
const BADGE_SIZE_MOBILE = 72;
const RAIL_GAP = 24;
const RAIL_GAP_MOBILE = 16;
const LOOP_S = 48;
const LOOP_S_MOBILE = 60;
const MIN_RAIL_BADGES = 10;

const BadgesSection = ({ badges }: BadgesSectionProps) => {
   const { isMobile } = useBreakpoint();
   const { reducedMotion } = useMotionPreference();

   if (badges.length === 0) return null;

   const badgeSize = isMobile ? BADGE_SIZE_MOBILE : BADGE_SIZE;
   const gap = isMobile ? RAIL_GAP_MOBILE : RAIL_GAP;
   const showRail = !reducedMotion && badges.length >= MIN_RAIL_BADGES;

   return (
      <div>
         <motion.div
            className="subsection-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: VIEWPORT_MARGIN }}
            variants={fadeInUp}
         >
            <BookOpen
               size={22}
               style={{ color: LAVENDER_SOFT }}
               aria-hidden="true"
            />
            <h3>{getSectionCopy("achievements").subsections.badges}</h3>
            <span className="subsection-count">{badges.length}</span>
         </motion.div>

         {showRail ? (
            <BadgeRail
               badges={badges}
               size={badgeSize}
               gap={gap}
               loopSeconds={isMobile ? LOOP_S_MOBILE : LOOP_S}
            />
         ) : (
            <motion.div
               initial="hidden"
               whileInView="visible"
               viewport={{ once: true, margin: VIEWPORT_MARGIN }}
               variants={fadeInUp}
               style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap,
                  paddingBottom: 12,
               }}
            >
               {badges.map((badge) => (
                  <RailBadge
                     key={badge.badgeId}
                     badge={badge}
                     size={badgeSize}
                  />
               ))}
            </motion.div>
         )}
      </div>
   );
};

export default BadgesSection;
