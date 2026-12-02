import type { ComponentType, CSSProperties } from "react";
import { motion, type Variants } from "motion/react";
import { VIEWPORT_MARGIN } from "@utils/animations";
import { LAVENDER_LIGHT, DURATION, EASING } from "@/constants/theme";
import useMotionPreference from "@hooks/useMotionPreference";
import SkillTagGroup from "./SkillTagGroup";
import SkillRail from "./SkillRail";

export type CategoryGlyph = ComponentType<{
   size?: number;
   strokeWidth?: number;
}>;

interface SkillCategoryProps {
   label: string;
   items: string[];
   glyph: CategoryGlyph;
   index: number;
   small?: boolean;
   breathe?: boolean;
   rails?: number;
   railOffset?: number;
}

const ruleVariants: Variants = {
   hidden: { opacity: 0, y: 12 },
   visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.default, ease: EASING.cinematic },
   },
};

const BREATH_TIMES = [0, 0.5, 1];
const BREATH_DURATION = 6;
const BREATH_OFFSET = 0.7;
const breathVariants: Variants = {
   visible: (index: number) => ({
      opacity: [1, 0.55, 1],
      transform: ["scale(1)", "scale(0.9)", "scale(1)"],
      transition: {
         duration: BREATH_DURATION,
         times: BREATH_TIMES,
         ease: BREATH_TIMES.slice(1).map(() => "easeInOut" as const),
         repeat: Infinity,
         delay: index * BREATH_OFFSET,
      },
   }),
};

const GLYPH_SIZE = 14;
const GLYPH_STYLE: CSSProperties = {
   display: "inline-flex",
   color: LAVENDER_LIGHT,
   lineHeight: 0,
};
const LABEL_STYLE: CSSProperties = {
   display: "inline-flex",
   alignItems: "center",
   gap: 8,
};
const RAILS_STYLE: CSSProperties = {
   display: "flex",
   flexDirection: "column",
   gap: 10,
};

const splitRows = (items: string[], count: number): string[][] => {
   const size = Math.ceil(items.length / count);
   return Array.from({ length: count }, (_, row) =>
      items.slice(row * size, (row + 1) * size),
   ).filter((row) => row.length > 0);
};

const SkillCategory = ({
   label,
   items,
   glyph: Glyph,
   index,
   small = false,
   breathe = false,
   rails = 0,
   railOffset = 0,
}: SkillCategoryProps) => {
   const { preference, reducedMotion } = useMotionPreference();
   const Heading = small ? motion.h4 : motion.h3;
   const breathing = breathe && !reducedMotion ? breathVariants : undefined;
   const asRails = rails > 0 && !reducedMotion;

   return (
      <motion.div
         key={asRails ? "rails" : "grid"}
         initial="hidden"
         whileInView="visible"
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
      >
         <Heading
            className="dashed-rule dashed-rule--centered"
            style={{ marginBottom: asRails ? 20 : 28 }}
            variants={ruleVariants}
         >
            <span style={LABEL_STYLE}>
               <motion.span
                  key={preference}
                  aria-hidden="true"
                  style={GLYPH_STYLE}
                  variants={breathing}
                  custom={index}
               >
                  <Glyph size={GLYPH_SIZE} strokeWidth={2} />
               </motion.span>
               {label}
            </span>
         </Heading>
         {asRails ? (
            <div style={RAILS_STYLE}>
               {splitRows(items, rails).map((row, rowIndex) => (
                  <SkillRail
                     key={row[0]}
                     items={row}
                     small={small}
                     reverse={(railOffset + rowIndex) % 2 === 1}
                  />
               ))}
            </div>
         ) : (
            <SkillTagGroup items={items} small={small} />
         )}
      </motion.div>
   );
};

export default SkillCategory;
