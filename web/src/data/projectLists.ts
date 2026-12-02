import type { Project, ProjectsFile } from "@/types";

export const listProjects = (file: ProjectsFile): Project[] => [
   ...file.featured_projects,
   ...(file.community_projects ?? []),
   ...file.collaborative_projects,
   ...file.other_projects,
];
