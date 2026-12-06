import type {
   BlueGreenDemoCopy,
   LogForgeDemoCopy,
   PipelineDemoCopy,
   ProjectsFile,
   TerminalDemoCopy,
} from "@/types";
import projectsData from "../../data/projects.json";

const { demos } = projectsData as ProjectsFile;

export const getPipelineDemoCopy = (): PipelineDemoCopy => demos["49"];
export const getTerminalDemoCopy = (): TerminalDemoCopy => demos["52"];
export const getBlueGreenDemoCopy = (): BlueGreenDemoCopy => demos["13"];
export const getLogForgeDemoCopy = (): LogForgeDemoCopy => demos["62"];
