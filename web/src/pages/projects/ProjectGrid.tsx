import { memo, type PointerEvent } from "react";
import { AnimatePresence } from "motion/react";
import type { ProjectWithCategory } from "./projectConstants";
import ProjectCard from "./ProjectCard";

interface ProjectGridProps {
   projects: ProjectWithCategory[];
   spotlightProjectId: number | null;
   hasFiltered: boolean;
   onOpenProject: (project: ProjectWithCategory) => void;
}

const trackPointer = (event: PointerEvent<HTMLDivElement>) => {
   if (event.pointerType !== "mouse") return;
   const card = (event.target as HTMLElement).closest<HTMLElement>(
      ".project-card",
   );
   if (!card) return;
   const box = card.getBoundingClientRect();
   card.style.setProperty("--mx", `${event.clientX - box.left}px`);
   card.style.setProperty("--my", `${event.clientY - box.top}px`);
};

const ProjectGrid = ({
   projects,
   spotlightProjectId,
   hasFiltered,
   onOpenProject,
}: ProjectGridProps) => {
   const ids = projects.map((project) => project.id).join(",");
   const layoutKey = `${spotlightProjectId}:${ids}`;

   return (
      <div
         className="project-grid"
         id="project-results"
         onPointerMove={trackPointer}
      >
         <AnimatePresence mode="popLayout">
            {projects.map((project, idx) => (
               <ProjectCard
                  key={`${project.category}-${project.id}-${project.title}`}
                  data={project}
                  index={idx}
                  entering={hasFiltered}
                  spotlight={project.id === spotlightProjectId}
                  wide={idx === 0 && project.category === "Featured"}
                  layoutKey={layoutKey}
                  onOpen={onOpenProject}
               />
            ))}
         </AnimatePresence>
      </div>
   );
};

export default memo(ProjectGrid);
