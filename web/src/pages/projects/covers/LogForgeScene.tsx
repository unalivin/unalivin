import { Shell } from "./kit/primitives";
import type { SceneCoverProps } from "./coverRegistry";
import { GRID } from "./kit/sceneTokens";
import Overlay from "./logforge/overlay";
import Stage from "./logforge/stage";

const LogForgeScene = ({ tint, flush }: Readonly<SceneCoverProps>) => (
   <Shell
      tint={tint}
      focus="54% 28%"
      texture={GRID}
      fit="contain"
      flush={flush}
      stage={<Stage tint={tint} />}
   >
      <Overlay tint={tint} />
   </Shell>
);

export default LogForgeScene;
