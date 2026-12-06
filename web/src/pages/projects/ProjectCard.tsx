import { memo, useRef, type CSSProperties, type Ref } from "react";
import {
   motion,
   useComposedRefs,
   type TargetAndTransition,
   type Transition,
} from "motion/react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { DURATION, EASING } from "@/constants/theme";
import { getSectionCopy } from "@data/sections";
import { VIEWPORT_MARGIN } from "@utils/animations";
import { fillTemplate } from "@utils/fillTemplate";
import { hasProjectUrl } from "@utils/projectMetadata";
import useMotionPreference from "@hooks/useMotionPreference";
import usePauseOffscreen from "@hooks/usePauseOffscreen";
import {
   getCategoryColors,
   type ProjectWithCategory,
} from "./projectConstants";
import ProjectLink from "./ProjectLink";
import ProjectCardHeader from "./ProjectCardHeader";
import ProjectCover from "./covers/ProjectCover";

interface ProjectCardProps {
   data: ProjectWithCategory;
   index?: number;
   entering?: boolean;
   spotlight?: boolean;
   wide?: boolean;
   layoutKey?: string;
   onOpen?: (project: ProjectWithCategory) => void;
   ref?: Ref<HTMLDivElement>;
}

const MAX_VISIBLE_TAGS = 5;
const LINK_LABELS = getSectionCopy("projects").links;

const CARD_LIFT = {
   y: -6,
   transition: { duration: DURATION.quick, ease: EASING.brisk },
};

const LAYOUT_SPRING: Transition = {
   type: "spring",
   stiffness: 300,
   damping: 30,
};

const CARDS_PER_VIEWPORT = 6;

const REVEAL = { rise: 24, duration: 0.5, step: 0.05, cap: 0.3 };
const ENTER = { rise: 12, duration: DURATION.default, step: 0.04, cap: 0.24 };

const CARD_EXIT: TargetAndTransition = {
   opacity: 0,
   scale: 0.96,
   transition: { duration: 0.3, ease: "easeIn" },
};

const ProjectCard = ({
   data,
   index = 0,
   entering = false,
   spotlight = false,
   wide = false,
   layoutKey,
   onOpen,
   ref,
}: ProjectCardProps) => {
   const { reducedMotion } = useMotionPreference();
   const rootRef = useRef<HTMLDivElement>(null);
   const composedRef = useComposedRefs(rootRef, ref);
   usePauseOffscreen(rootRef);
   const hasGithub = hasProjectUrl(data.github);
   const hasLive = hasProjectUrl(data.live);
   const colors = getCategoryColors(data.category);
   const isFeatured = data.category === "Featured";
   const isCollab = data.category === "Collab";

   const hasDetail =
      (data.features?.length ?? 0) > 0 ||
      (data.contributors?.length ?? 0) > 0 ||
      Boolean(data.description);
   const clickable = hasDetail && Boolean(onOpen);

   const visibleTags = data.tools_tech.slice(0, MAX_VISIBLE_TAGS);
   const hiddenTagCount = data.tools_tech.length - visibleTags.length;
   const lift = reducedMotion ? undefined : CARD_LIFT;
   const entrance = entering ? ENTER : REVEAL;
   const delay = Math.min(
      (index % CARDS_PER_VIEWPORT) * entrance.step,
      entrance.cap,
   );

   return (
      <motion.div
         ref={composedRef}
         className={`glass-card project-card${spotlight ? " project-card--spotlight" : ""}${wide ? " project-card--wide" : ""}`}
         style={{ "--project-accent": colors.accent } as CSSProperties}
         layout="position"
         layoutDependency={layoutKey}
         initial={{ opacity: 0, y: entrance.rise }}
         whileInView={{
            opacity: 1,
            y: 0,
            transition: {
               duration: entrance.duration,
               ease: EASING.cinematic,
               delay,
            },
         }}
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
         exit={CARD_EXIT}
         transition={{
            duration: DURATION.quick,
            ease: EASING.brisk,
            layout: LAYOUT_SPRING,
         }}
         whileHover={lift}
      >
         <ProjectCover
            projectId={data.id}
            accent={colors.accent}
            bleed={wide}
         />

         <div className="project-card-body">
            <ProjectCardHeader
               data={data}
               isFeatured={isFeatured}
               isCollab={isCollab}
               spotlight={spotlight}
            />

            <p className="project-card-summary">{data.description}</p>

            <div className="project-card-tags">
               {visibleTags.map((tool) => (
                  <span key={`${data.id}-tool-${tool}`}>{tool}</span>
               ))}
               {hiddenTagCount > 0 && (
                  <span className="project-card-more-tags">
                     +{hiddenTagCount}
                  </span>
               )}
            </div>

            {(clickable || hasGithub || hasLive) && (
               <div className="project-card-actions">
                  {clickable && (
                     <button
                        type="button"
                        onClick={() => onOpen?.(data)}
                        className="project-action project-action--primary"
                        aria-label={fillTemplate(LINK_LABELS.details_label, {
                           title: data.title,
                        })}
                     >
                        {LINK_LABELS.details}
                        <ArrowRight
                           size={16}
                           className="action-arrow"
                           aria-hidden="true"
                        />
                     </button>
                  )}
                  {hasGithub && (
                     <ProjectLink
                        href={data.github}
                        label={LINK_LABELS.source}
                        ariaLabel={fillTemplate(LINK_LABELS.source_label, {
                           title: data.title,
                        })}
                        icon={FaGithub}
                        accentColor={colors.accent}
                     />
                  )}
                  {hasLive && (
                     <ProjectLink
                        href={data.live}
                        label={LINK_LABELS.live}
                        ariaLabel={fillTemplate(LINK_LABELS.live_label, {
                           title: data.title,
                        })}
                        icon={ExternalLink}
                        accentColor={colors.accent}
                     />
                  )}
               </div>
            )}
         </div>
      </motion.div>
   );
};

export default memo(ProjectCard);
