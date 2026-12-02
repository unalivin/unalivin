import { lazy } from "react";
import type { ComponentType, LazyExoticComponent } from "react";
import type { EngagementSceneKey } from "@/types";
import type { TintProps } from "@pages/projects/covers/kit/sceneTokens";

type EngagementScene = LazyExoticComponent<ComponentType<TintProps>>;

export const ENGAGEMENT_SCENES: Record<EngagementSceneKey, EngagementScene> = {
   "landing-zone": lazy(() => import("./LandingZoneScene")),
   "security-controls": lazy(() => import("./SecurityControlsScene")),
   "tf-modernize": lazy(() => import("./TfModernizeScene")),
   "mlops-loop": lazy(() => import("./MlopsLoopScene")),
   "consulting-loop": lazy(() => import("./ConsultingLoopScene")),
   "aws-intern": lazy(() => import("./AwsInternScene")),
   "ikarus-devops": lazy(() => import("./IkarusDevopsScene")),
};
