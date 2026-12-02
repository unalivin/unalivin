import type { ComponentType } from "react";
import AgentRecipesVariant from "./docs/AgentRecipesVariant";
import ClaudeRecipesVariant from "./docs/ClaudeRecipesVariant";
import LintVariant from "./docs/LintVariant";
import ListVariant from "./docs/ListVariant";
import { SceneRoot } from "./docs/primitives";

interface CoverSceneProps {
   tint: string;
   variant?: string;
}

const VARIANTS: Record<string, ComponentType<{ tint: string }>> = {
   lint: LintVariant,
   "claude-recipes": ClaudeRecipesVariant,
   list: ListVariant,
   "agent-recipes": AgentRecipesVariant,
};

const DocsScene = ({ tint, variant }: CoverSceneProps) => {
   const Variant: ComponentType<{ tint: string }> | undefined =
      VARIANTS[variant ?? ""];
   if (!Variant) {
      if (import.meta.env.DEV && variant !== undefined) {
         console.warn(
            `DocsScene: unknown variant "${variant}", rendering the bare backdrop`,
         );
      }
      return <SceneRoot tint={tint} focus="50% 40%" lattice="dots" />;
   }
   return <Variant tint={tint} />;
};

export default DocsScene;
