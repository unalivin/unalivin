import type { ComponentType } from "react";
import BlueGreen from "./infra/BlueGreen";
import Pipeline from "./infra/Pipeline";
import type { TintProps } from "./infra/tokens";

const VARIANTS: Record<string, ComponentType<TintProps>> = {
   default: BlueGreen,
   pipeline: Pipeline,
};

interface InfraSceneProps extends TintProps {
   variant?: string;
}

const InfraScene = ({ tint, variant = "default" }: InfraSceneProps) => {
   const Body = VARIANTS[variant] ?? BlueGreen;
   if (import.meta.env.DEV && !Object.hasOwn(VARIANTS, variant)) {
      console.warn(
         `InfraScene: unknown variant "${variant}", rendering "default"`,
      );
   }
   return <Body tint={tint} />;
};

export default InfraScene;
