import type { ComponentType } from "react";
import { lazy } from "react";
import { getSectionCopy } from "@data/sections";

export interface ProjectDemoProps {
   accent: string;
   isMobile: boolean;
}

interface ProjectDemo {
   label: string;
   Demo: ComponentType<ProjectDemoProps>;
}

const PipelineBeams = lazy(() => import("./PipelineBeams"));
const TerminalDemo = lazy(() => import("./TerminalDemo"));
const BlueGreenCompare = lazy(() => import("./BlueGreenCompare"));
const LogForgeFlow = lazy(() => import("./LogForgeFlow"));

const DEMO_BY_ID: Record<number, ComponentType<ProjectDemoProps>> = {
   49: PipelineBeams,
   52: TerminalDemo,
   13: BlueGreenCompare,
   62: LogForgeFlow,
};

const DEMO_LABELS = getSectionCopy("projects").modal.demos;

export const getProjectDemo = (id: number): ProjectDemo | undefined => {
   const Demo = DEMO_BY_ID[id];
   return Demo && { label: DEMO_LABELS[id], Demo };
};
