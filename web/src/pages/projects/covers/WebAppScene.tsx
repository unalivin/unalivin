import type { ComponentType } from "react";
import ContactsPanel from "./webapp/ContactsPanel";
import DefaultPanel from "./webapp/DefaultPanel";
import DirectoryPanel from "./webapp/DirectoryPanel";
import PlacementPanel from "./webapp/PlacementPanel";
import SocialPanel from "./webapp/SocialPanel";
import TravelPanel from "./webapp/TravelPanel";
import TutoringPanel from "./webapp/TutoringPanel";
import { ROOT, type PanelProps } from "./webapp/shared";

interface CoverSceneProps {
   tint: string;
   variant?: string;
}

const STAGE_BY_VARIANT: Record<string, ComponentType<PanelProps>> = {
   placement: PlacementPanel,
   language: TutoringPanel,
   directory: DirectoryPanel,
   contacts: ContactsPanel,
   social: SocialPanel,
   travel: TravelPanel,
};

const WebAppScene = ({ tint, variant }: CoverSceneProps) => {
   const Stage = STAGE_BY_VARIANT[variant ?? ""] ?? DefaultPanel;
   if (
      import.meta.env.DEV &&
      variant !== undefined &&
      !Object.hasOwn(STAGE_BY_VARIANT, variant)
   ) {
      console.warn(
         `WebAppScene: unknown variant "${variant}", rendering the default panel`,
      );
   }
   return (
      <div aria-hidden="true" style={ROOT}>
         <Stage tint={tint} />
      </div>
   );
};

export default WebAppScene;
