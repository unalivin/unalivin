import type { CSSProperties } from "react";
import {
   motion,
   type TargetAndTransition,
   type Transition,
   type Variants,
} from "motion/react";
import { TEXT_PRIMARY } from "@/constants/theme";
import { getSkillIcon } from "@utils/skillIcons";
import { getSkillLink } from "@data/skillLinks";
import { CHIP_SIZES } from "./skillChipStyles";

const TRANSPARENT = "rgba(255, 255, 255, 0)";
const CHIP_TRANSITION: Transition = {
   scale: { type: "spring", stiffness: 500, damping: 28 },
   borderColor: { duration: 0.2 },
   backgroundColor: { duration: 0.2 },
};

const CHIP_BASE: CSSProperties = {
   display: "inline-flex",
   alignItems: "center",
   flexShrink: 0,
   whiteSpace: "nowrap",
   fontWeight: 600,
   color: TEXT_PRIMARY,
   cursor: "default",
   borderWidth: 1,
   borderStyle: "solid",
   borderColor: TRANSPARENT,
   backgroundColor: TRANSPARENT,
   borderRadius: 10,
};

interface SkillChipProps {
   name: string;
   small?: boolean;
   hover?: TargetAndTransition;
   focus?: TargetAndTransition;
   variants?: Variants;
   custom?: number;
   focusable?: boolean;
}

const SkillChip = ({
   name,
   small = false,
   hover,
   focus,
   variants,
   custom,
   focusable = true,
}: Readonly<SkillChipProps>) => {
   const size = small ? CHIP_SIZES.small : CHIP_SIZES.regular;
   const icon = getSkillIcon(name);
   const href = getSkillLink(name);
   const style: CSSProperties = {
      ...CHIP_BASE,
      ...(href && { cursor: "pointer", textDecoration: "none" }),
      padding: size.padding,
      gap: size.gap,
      fontSize: size.fontSize,
   };
   const content = (
      <>
         {icon && (
            <icon.Icon
               size={size.icon}
               color={icon.color}
               style={{ flexShrink: 0 }}
               aria-hidden="true"
            />
         )}
         {name}
      </>
   );
   const linkProps = href
      ? {
           href,
           target: "_blank",
           rel: "noopener noreferrer",
           tabIndex: focusable ? undefined : -1,
        }
      : {};
   if (!hover && !focus && !variants) {
      return href ? (
         <a style={style} {...linkProps}>
            {content}
         </a>
      ) : (
         <span style={style}>{content}</span>
      );
   }
   const motionProps = {
      custom,
      variants,
      whileHover: hover,
      whileFocus: focus,
      transition: CHIP_TRANSITION,
      style,
   };
   if (href) {
      return (
         <motion.a {...motionProps} {...linkProps}>
            {content}
         </motion.a>
      );
   }
   return <motion.span {...motionProps}>{content}</motion.span>;
};

export default SkillChip;
