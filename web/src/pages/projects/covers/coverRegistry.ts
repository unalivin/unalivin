import type { ComponentType } from "react";
import { lazy } from "react";

export interface SceneCoverProps {
   tint: string;
   variant?: string;
   flush?: boolean;
}

type SceneComponent = ComponentType<SceneCoverProps>;

const InfraScene = lazy(() => import("./InfraScene"));
const McpScene = lazy(() => import("./McpScene"));
const MlScene = lazy(() => import("./MlScene"));
const MlopsScene = lazy(() => import("./MlopsScene"));
const GraphScene = lazy(() => import("./GraphScene"));
const GameScene = lazy(() => import("./GameScene"));
const DocsScene = lazy(() => import("./DocsScene"));
const AutomationScene = lazy(() => import("./AutomationScene"));
const WebAppScene = lazy(() => import("./WebAppScene"));
const GateScene = lazy(() => import("./GateScene"));
const TaxScene = lazy(() => import("./TaxScene"));
const PluginScene = lazy(() => import("./PluginScene"));
const GuideScene = lazy(() => import("./GuideScene"));
const GovernanceScene = lazy(() => import("./GovernanceScene"));
const AgentCoreScene = lazy(() => import("./AgentCoreScene"));
const DiagramScene = lazy(() => import("./DiagramScene"));
const ForgeScene = lazy(() => import("./ForgeScene"));
const BrainScene = lazy(() => import("./BrainScene"));
const WorkflowScene = lazy(() => import("./WorkflowScene"));
const GalleryScene = lazy(() => import("./GalleryScene"));
const ExtensionScene = lazy(() => import("./ExtensionScene"));
const LedgerScene = lazy(() => import("./LedgerScene"));
const PredictorScene = lazy(() => import("./PredictorScene"));
const LeaderboardScene = lazy(() => import("./LeaderboardScene"));
const PortfolioScene = lazy(() => import("./PortfolioScene"));
const ArenaScene = lazy(() => import("./ArenaScene"));
const AmongUsScene = lazy(() => import("./AmongUsScene"));
const StudyHubScene = lazy(() => import("./StudyHubScene"));
const LibraryScene = lazy(() => import("./LibraryScene"));
const CostScene = lazy(() => import("./CostScene"));
const LogForgeScene = lazy(() => import("./LogForgeScene"));

type ProjectCover = {
   Scene: SceneComponent;
   variant?: string;
};

const COVER_BY_ID: Record<number, ProjectCover> = {
   49: { Scene: MlopsScene },
   52: { Scene: GovernanceScene },
   61: { Scene: AgentCoreScene },
   62: { Scene: LogForgeScene },
   50: { Scene: GraphScene },
   44: { Scene: GalleryScene },
   37: { Scene: ExtensionScene },
   15: { Scene: LedgerScene },
   2: { Scene: PredictorScene },
   13: { Scene: InfraScene },
   20: { Scene: LeaderboardScene },
   3: { Scene: PortfolioScene },
   22: { Scene: McpScene, variant: "memory" },

   39: { Scene: ArenaScene },
   21: { Scene: WebAppScene, variant: "placement" },
   1: { Scene: WebAppScene, variant: "language" },
   4: { Scene: AmongUsScene },
   23: { Scene: WebAppScene, variant: "directory" },
   27: { Scene: StudyHubScene },

   51: { Scene: WebAppScene, variant: "contacts" },
   46: { Scene: LibraryScene },
   40: { Scene: AutomationScene, variant: "instagram" },
   7: { Scene: InfraScene, variant: "pipeline" },
   14: { Scene: MlScene },
   11: { Scene: WebAppScene, variant: "social" },
   5: { Scene: WebAppScene, variant: "travel" },
   12: { Scene: GameScene, variant: "pacman" },
   16: { Scene: GameScene, variant: "minesweeper" },
   17: { Scene: GameScene, variant: "snake" },
   18: { Scene: GameScene, variant: "flappy" },

   57: { Scene: DiagramScene },
   58: { Scene: ForgeScene },
   59: { Scene: BrainScene },
   60: { Scene: WorkflowScene },
   45: { Scene: DocsScene, variant: "lint" },
   47: { Scene: TaxScene },
   38: { Scene: PluginScene },
   36: { Scene: CostScene },
   43: { Scene: McpScene, variant: "bedrock" },
   30: { Scene: GateScene, variant: "middleware" },
   35: { Scene: DocsScene, variant: "claude-recipes" },
   31: { Scene: DocsScene, variant: "list" },
   32: { Scene: GuideScene },
   33: { Scene: DocsScene, variant: "agent-recipes" },
   34: { Scene: GateScene, variant: "git" },
   42: { Scene: AutomationScene, variant: "badge" },
   53: { Scene: AutomationScene, variant: "card-github" },
   55: { Scene: AutomationScene, variant: "card-oss" },
   56: { Scene: AutomationScene, variant: "kit" },
};

export const getProjectCover = (id: number): ProjectCover | undefined =>
   COVER_BY_ID[id];
