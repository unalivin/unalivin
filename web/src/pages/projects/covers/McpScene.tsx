import BedrockVariant from "./mcp/BedrockVariant";
import MemoryVariant from "./mcp/MemoryVariant";
import type { TintProps } from "./kit/sceneTokens";

interface CoverSceneProps {
   tint: string;
   variant?: string;
}

const VARIANTS: Record<string, React.FC<TintProps>> = {
   memory: MemoryVariant,
   bedrock: BedrockVariant,
};

const McpScene = ({ tint, variant }: CoverSceneProps) => {
   const Variant = VARIANTS[variant ?? ""] ?? MemoryVariant;
   if (
      import.meta.env.DEV &&
      variant !== undefined &&
      !Object.hasOwn(VARIANTS, variant)
   ) {
      console.warn(
         `McpScene: unknown variant "${variant}", rendering "memory"`,
      );
   }
   return <Variant tint={tint} />;
};

export default McpScene;
