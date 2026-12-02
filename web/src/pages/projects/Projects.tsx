import {
   useState,
   useMemo,
   useCallback,
   useDeferredValue,
   useRef,
   type CSSProperties,
} from "react";
import { motion, type Variants } from "motion/react";
import { Search, X } from "lucide-react";
import {
   getAllProjects,
   getFeaturedProjects,
   getCollaborativeProjects,
   getOtherProjects,
   getCommunityProjects,
   getSpotlightProjectId,
} from "@data/projects";
import { getSectionCopy } from "@data/sections";
import {
   LAVENDER,
   DURATION,
   EASING,
   MONO_FONT,
   TEXT_SECONDARY,
   MAX_WIDTH,
} from "@/constants/theme";
import PageSection from "@components/layout/PageSection";
import useMotionPreference from "@hooks/useMotionPreference";
import type { Project, ProjectFilter } from "@/types";
import { fillTemplate } from "@utils/fillTemplate";
import { parseProjectDate } from "@utils/projectMetadata";
import {
   projectSlug,
   readProjectParam,
   writeProjectParam,
} from "@utils/projectLink";
import { FILTERS, filterLabel } from "./projectConstants";
import type { ProjectCategory, ProjectWithCategory } from "./projectConstants";
import ProjectGrid from "./ProjectGrid";
import OpenSourceBanner from "./OpenSourceBanner";
import ProjectModal from "./ProjectModal";
import "./projects.css";

const filterBarVariants: Variants = {
   hidden: {},
   visible: { transition: { staggerChildren: 0.04 } },
};

const filterChipVariants: Variants = {
   hidden: { opacity: 0, y: 16 },
   visible: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.default, ease: EASING.cinematic },
   },
};

const CHIP_RADIUS = 12;
const ACTIVE_LABEL = "rgb(var(--ch-white))";

const CHIP_STYLE: CSSProperties = {
   position: "relative",
   display: "inline-flex",
   alignItems: "center",
   gap: 8,
   padding: "8px 12px",
   minHeight: 44,
   borderRadius: CHIP_RADIUS,
   fontSize: 13,
   fontFamily: MONO_FONT,
   fontWeight: 500,
   cursor: "pointer",
   border: "1px solid rgb(var(--ch-white) / 0.06)",
   background: "rgb(var(--ch-white) / 0.03)",
   transition: "color 0.2s ease",
};

const PILL_STYLE: CSSProperties = {
   position: "absolute",
   inset: -1,
   borderRadius: CHIP_RADIUS,
   background: LAVENDER,
};

const PILL_SPRING = { type: "spring", stiffness: 500, damping: 40 } as const;
const TAP = { scale: 0.97 };

const FIELDSET_RESET: CSSProperties = { border: 0, margin: 0, padding: 0 };

const CATEGORY_LISTS: [ProjectCategory, Project[]][] = [
   ["Featured", getFeaturedProjects()],
   ["Community", getCommunityProjects()],
   ["Collab", getCollaborativeProjects()],
   ["Others", getOtherProjects()],
];
const CATEGORY_OF = new Map(
   CATEGORY_LISTS.flatMap(([category, list]) =>
      list.map((project) => [project, category] as const),
   ),
);

const PROJECTS: ProjectWithCategory[] = getAllProjects().map((project) => ({
   ...project,
   category: CATEGORY_OF.get(project) ?? "Others",
}));

const countIn = (category: ProjectCategory) =>
   PROJECTS.filter((project) => project.category === category).length;

const COUNTS: Record<ProjectFilter, number> = {
   All: PROJECTS.length,
   Featured: countIn("Featured"),
   Community: countIn("Community"),
   Collab: countIn("Collab"),
   Others: countIn("Others"),
};

const VISIBLE_FILTERS = FILTERS.filter((f) => f === "All" || COUNTS[f] > 0);

const projectFromLink = (): ProjectWithCategory | null => {
   const slug = readProjectParam();
   if (!slug) return null;
   const match = PROJECTS.find(
      (project) => projectSlug(project.title) === slug,
   );
   if (match) return match;
   writeProjectParam(null);
   return null;
};

const Projects = () => {
   const { reducedMotion } = useMotionPreference();
   const [activeFilter, setActiveFilter] = useState<ProjectFilter>("Featured");
   const { title, subtitle, search } = getSectionCopy("projects");
   const [query, setQuery] = useState("");
   const deferredQuery = useDeferredValue(query);
   const searchRef = useRef<HTMLInputElement>(null);
   const [hasFiltered, setHasFiltered] = useState(false);
   const [selectedProject, setSelectedProject] =
      useState<ProjectWithCategory | null>(projectFromLink);

   const handleFilterChange = useCallback((filter: ProjectFilter) => {
      setActiveFilter(filter);
      setHasFiltered(true);
   }, []);

   const spotlightProjectId =
      activeFilter === "Featured" && !deferredQuery.trim()
         ? getSpotlightProjectId()
         : null;

   const categoryProjects = useMemo(() => {
      const list =
         activeFilter === "All"
            ? [...PROJECTS]
            : PROJECTS.filter((project) => project.category === activeFilter);

      return list.sort(
         (a, b) =>
            parseProjectDate(b.date).getTime() -
            parseProjectDate(a.date).getTime(),
      );
   }, [activeFilter]);

   const filteredProjects = useMemo(() => {
      const terms = deferredQuery.trim().toLowerCase().split(/\s+/);
      const matches = categoryProjects.filter((project) => {
         const text = [
            project.title,
            project.description,
            ...project.tools_tech,
         ]
            .join(" ")
            .toLowerCase();
         return terms.every((term) => text.includes(term));
      });
      const spotlight = matches.find(
         (project) => project.id === spotlightProjectId,
      );
      return spotlight
         ? [spotlight, ...matches.filter((project) => project !== spotlight)]
         : matches;
   }, [categoryProjects, deferredQuery, spotlightProjectId]);

   const hasSpotlight = filteredProjects.some(
      (project) => project.id === spotlightProjectId,
   );

   const clearSearch = () => {
      setQuery("");
      searchRef.current?.focus();
   };

   const handleOpenProject = useCallback((project: ProjectWithCategory) => {
      setSelectedProject(project);
      writeProjectParam(projectSlug(project.title));
   }, []);

   const handleCloseProject = useCallback(() => {
      setSelectedProject(null);
      writeProjectParam(null);
   }, []);

   const projectGrid = useMemo(
      () => (
         <ProjectGrid
            projects={filteredProjects}
            spotlightProjectId={spotlightProjectId}
            hasFiltered={hasFiltered}
            onOpenProject={handleOpenProject}
         />
      ),
      [filteredProjects, spotlightProjectId, hasFiltered, handleOpenProject],
   );

   return (
      <PageSection id="projects" title={title} subtitle={subtitle}>
         <div style={{ maxWidth: MAX_WIDTH, margin: "0 auto" }}>
            <motion.div
               className="project-toolbar"
               variants={filterBarVariants}
            >
               <fieldset
                  className="project-filters"
                  aria-label={search.filter_label}
                  style={FIELDSET_RESET}
               >
                  {VISIBLE_FILTERS.map((filter) => {
                     const isActive = activeFilter === filter;
                     const count = COUNTS[filter];
                     const label = filterLabel(filter);
                     return (
                        <motion.button
                           key={filter}
                           type="button"
                           onClick={() => handleFilterChange(filter)}
                           style={{
                              ...CHIP_STYLE,
                              color: isActive ? ACTIVE_LABEL : TEXT_SECONDARY,
                           }}
                           variants={filterChipVariants}
                           whileTap={TAP}
                           aria-pressed={isActive}
                           aria-controls="project-results"
                           aria-label={fillTemplate(
                              count === 1
                                 ? search.filter_count_one
                                 : search.filter_count_many,
                              { filter: label, count },
                           )}
                        >
                           {isActive && (
                              <motion.span
                                 layoutId="project-filter"
                                 aria-hidden="true"
                                 style={PILL_STYLE}
                                 transition={PILL_SPRING}
                              />
                           )}
                           <span style={{ position: "relative" }}>{label}</span>
                           <span
                              aria-hidden="true"
                              style={{
                                 position: "relative",
                                 fontFamily: MONO_FONT,
                                 fontSize: 11,
                                 fontWeight: 600,
                                 opacity: 0.65,
                                 padding: "1px 6px",
                                 borderRadius: 6,
                                 background: isActive
                                    ? "rgb(var(--ch-black) / 0.18)"
                                    : "rgb(var(--ch-white) / 0.06)",
                                 transition: "background-color 0.2s ease",
                                 fontVariantNumeric: "tabular-nums",
                              }}
                           >
                              {count}
                           </span>
                        </motion.button>
                     );
                  })}
               </fieldset>
               <div className="project-search">
                  <Search size={18} aria-hidden="true" />
                  <input
                     ref={searchRef}
                     type="text"
                     inputMode="search"
                     enterKeyHint="search"
                     name="project-search"
                     value={query}
                     onChange={(event) => {
                        setQuery(event.target.value);
                        setHasFiltered(true);
                     }}
                     onKeyDown={(event) => {
                        if (event.key === "Escape") clearSearch();
                     }}
                     placeholder={search.placeholder}
                     aria-label={search.label}
                     aria-describedby="project-result-count"
                     aria-controls="project-results"
                     autoComplete="off"
                     spellCheck={false}
                  />
                  {query && (
                     <button
                        type="button"
                        className="project-action"
                        aria-label={search.clear}
                        onClick={clearSearch}
                     >
                        <X size={16} aria-hidden="true" />
                     </button>
                  )}
               </div>
            </motion.div>

            <div className="project-results-summary">
               <span id="project-result-count" role="status" aria-live="polite">
                  {fillTemplate(search.summary, {
                     shown: filteredProjects.length,
                     total: COUNTS[activeFilter],
                  })}
               </span>
               <span>
                  {hasSpotlight ? search.order_spotlight : search.order_newest}
               </span>
            </div>

            {filteredProjects.length ? (
               projectGrid
            ) : (
               <motion.div
                  className="project-empty"
                  id="project-results"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: EASING.cinematic }}
               >
                  <h3>{search.empty_title}</h3>
                  <p>
                     {COUNTS.All === 0
                        ? "Projects are being added."
                        : fillTemplate(search.empty_body, {
                             total: COUNTS.All,
                          })}
                  </p>
                  <button
                     type="button"
                     className="btn-outline"
                     onClick={() => {
                        handleFilterChange("All");
                        clearSearch();
                     }}
                  >
                     {search.reset}
                  </button>
               </motion.div>
            )}

            <OpenSourceBanner />
         </div>

         <ProjectModal project={selectedProject} onClose={handleCloseProject} />
      </PageSection>
   );
};

export default Projects;
