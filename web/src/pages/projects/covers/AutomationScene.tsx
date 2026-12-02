import type { PipelineProps } from "./automation/sceneTokens";
import { BASE_GRADIENT } from "./kit/sceneTokens";
import CarouselPipeline from "./automation/CarouselPipeline";
import BadgePipeline from "./automation/BadgePipeline";
import GithubCardPipeline from "./automation/GithubCardPipeline";
import LeetcodeCardPipeline from "./automation/LeetcodeCardPipeline";
import OssCardPipeline from "./automation/OssCardPipeline";
import KitPipeline from "./automation/KitPipeline";

interface CoverSceneProps {
   tint: string;
   variant?: string;
}

type AutomationVariant =
   | "instagram"
   | "badge"
   | "card-github"
   | "card-leetcode"
   | "card-oss"
   | "kit";

interface VariantSpec {
   Pipeline: (props: PipelineProps) => React.JSX.Element;
   focus: string;
}

const VARIANTS = {
   instagram: { Pipeline: CarouselPipeline, focus: "74% 44%" },
   badge: { Pipeline: BadgePipeline, focus: "72% 44%" },
   "card-github": { Pipeline: GithubCardPipeline, focus: "60% 45%" },
   "card-leetcode": { Pipeline: LeetcodeCardPipeline, focus: "56% 44%" },
   "card-oss": { Pipeline: OssCardPipeline, focus: "62% 42%" },
   kit: { Pipeline: KitPipeline, focus: "70% 44%" },
} satisfies Record<AutomationVariant, VariantSpec>;

const DEFAULT_VARIANT: AutomationVariant = "instagram";

const isVariant = (key: string): key is AutomationVariant =>
   Object.hasOwn(VARIANTS, key);

const resolveVariant = (variant?: string): AutomationVariant => {
   if (variant === undefined) {
      return DEFAULT_VARIANT;
   }
   if (isVariant(variant)) {
      return variant;
   }
   if (import.meta.env.DEV) {
      console.warn(
         `AutomationScene: unknown variant "${variant}", rendering "${DEFAULT_VARIANT}"`,
      );
   }
   return DEFAULT_VARIANT;
};

const FILL: React.CSSProperties = { position: "absolute", inset: 0 };

const AutomationScene = ({ tint, variant }: CoverSceneProps) => {
   const { Pipeline, focus } = VARIANTS[resolveVariant(variant)];
   return (
      <div
         aria-hidden="true"
         style={{
            ...FILL,
            overflow: "hidden",
            background: BASE_GRADIENT,
         }}
      >
         <div
            style={{
               ...FILL,
               background: `radial-gradient(circle at ${focus}, ${tint}1f 0%, transparent 60%)`,
            }}
         />
         <div
            style={{
               ...FILL,
               opacity: 0.05,
               backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
               backgroundSize: "20px 20px",
            }}
         />
         <Pipeline tint={tint} />
      </div>
   );
};

export default AutomationScene;
