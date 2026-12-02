import { ExternalLink } from "lucide-react";
import { getSectionCopy } from "@data/sections";
import { newTabLabel } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { MEDIA_QUERIES, MONO_FONT, TOUCH_HIT_AREA } from "@/constants/theme";
import useMediaQuery from "@hooks/useMediaQuery";

interface ProjectSourceLinkProps {
   href: string;
   label?: string;
   projectName: string;
   accentColor: string;
}

const ProjectSourceLink = ({
   href,
   label = getSectionCopy("experience").links.source,
   projectName,
   accentColor,
}: ProjectSourceLinkProps) => {
   const coarsePointer = useMediaQuery(MEDIA_QUERIES.coarse);

   return (
      <a
         href={href}
         target="_blank"
         rel="noopener noreferrer"
         aria-label={newTabLabel(
            fillTemplate(getSectionCopy("experience").links.source_label, {
               name: projectName,
            }),
         )}
         style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            marginTop: 10,
            padding: "5px 10px",
            borderRadius: 8,
            border: `1px solid ${accentColor}40`,
            background: `${accentColor}12`,
            color: accentColor,
            fontFamily: MONO_FONT,
            fontSize: 11,
            lineHeight: 1.4,
            textDecoration: "none",
         }}
      >
         {coarsePointer && <span aria-hidden="true" style={TOUCH_HIT_AREA} />}
         <ExternalLink size={11} style={{ flexShrink: 0 }} />
         {label}
      </a>
   );
};

export default ProjectSourceLink;
