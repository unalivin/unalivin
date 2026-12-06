import { Shell } from "./kit/primitives";
import { GRID } from "./kit/sceneTokens";
import Overlay from "./logforge/overlay";
import Stage from "./logforge/stage";

const LogForgeScene = ({ tint }: Readonly<{ tint: string }>) => (
   <Shell
      tint={tint}
      focus="54% 28%"
      texture={GRID}
      stage={<Stage tint={tint} />}
   >
      <Overlay tint={tint} />
   </Shell>
);

export default LogForgeScene;
