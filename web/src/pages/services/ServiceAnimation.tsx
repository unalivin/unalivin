import { useEffect, useRef } from "react";
import { useInView } from "motion/react";
import type { ServiceKey } from "@/types";
import { watchVisibility } from "@hooks/usePauseOffscreen";
import useMotionPreference from "@hooks/useMotionPreference";
import { SCENES } from "./serviceScenes";

interface ServiceAnimationProps {
   serviceKey: ServiceKey;
   color: string;
   compact?: boolean;
}

const SCENE_MAP: Record<ServiceKey, string> = {
   "forward-deployed": "monitoring",
   "landing-zones": "baselines",
   "iac-cicd": "supply-chain",
   "cloud-networking": "automation",
   "mlops-genai": "detection",
   "agent-tooling": "forensics",
   "full-stack": "web",
};

const ART_MOUNT_MARGIN = "300px 0px";
const VIEWBOX = { width: 200, height: 96 };

const ServiceAnimation = ({
   serviceKey,
   color,
   compact = false,
}: Readonly<ServiceAnimationProps>) => {
   const { reducedMotion, preference } = useMotionPreference();
   const frameRef = useRef<HTMLDivElement>(null);
   const nearViewport = useInView(frameRef, { margin: ART_MOUNT_MARGIN });
   const scene = SCENES[serviceKey];

   useEffect(() => {
      const svg = frameRef.current?.querySelector("svg");
      if (!svg || reducedMotion) return;
      return watchVisibility(svg, "0px", (visible) => {
         if (visible) svg.unpauseAnimations();
         else svg.pauseAnimations();
      });
   }, [nearViewport, reducedMotion, preference]);

   if (!scene || !SCENE_MAP[serviceKey]) return null;

   const maxWidth = compact ? 340 : 400;
   const padding = compact ? "8px 12px" : "12px";

   return (
      <div
         ref={frameRef}
         aria-hidden="true"
         style={{ width: "100%", maxWidth, boxSizing: "border-box", padding }}
      >
         {nearViewport ? (
            <svg
               key={preference}
               viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
               style={{ display: "block", width: "100%", height: "auto" }}
               dangerouslySetInnerHTML={{
                  __html: scene(color, !reducedMotion),
               }}
            />
         ) : (
            <div
               style={{
                  width: "100%",
                  aspectRatio: `${VIEWBOX.width} / ${VIEWBOX.height}`,
               }}
            />
         )}
      </div>
   );
};

export default ServiceAnimation;
