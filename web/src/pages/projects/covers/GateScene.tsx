import GitVariant from "./gate/GitVariant";
import MiddlewareVariant from "./gate/MiddlewareVariant";
import type { TintProps } from "./kit/sceneTokens";

interface CoverSceneProps {
   tint: string;
   variant?: string;
}

const VARIANTS: Record<string, React.FC<TintProps>> = {
   middleware: MiddlewareVariant,
   git: GitVariant,
};

const GateScene = ({ tint, variant }: CoverSceneProps) => {
   const Variant = VARIANTS[variant ?? ""] ?? MiddlewareVariant;
   if (
      import.meta.env.DEV &&
      variant !== undefined &&
      !Object.hasOwn(VARIANTS, variant)
   ) {
      console.warn(
         `GateScene: unknown variant "${variant}", rendering "middleware"`,
      );
   }
   return <Variant tint={tint} />;
};

export default GateScene;
