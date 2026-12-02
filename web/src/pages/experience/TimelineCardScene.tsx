import type { CSSProperties } from "react";
import type { EngagementSceneKey } from "@/types";
import EngagementScene from "./scenes/EngagementScene";

interface TimelineCardSceneProps {
   scene: EngagementSceneKey;
   tint: string;
   stacked: boolean;
}

const COLUMN: CSSProperties = { flex: 1, width: "100%", minHeight: 212 };
const STRIP: CSSProperties = {
   width: "100%",
   aspectRatio: "16 / 9",
   maxHeight: 180,
};

const TimelineCardScene = ({
   scene,
   tint,
   stacked,
}: Readonly<TimelineCardSceneProps>) => (
   <EngagementScene
      scene={scene}
      tint={tint}
      style={stacked ? STRIP : COLUMN}
   />
);

export default TimelineCardScene;
