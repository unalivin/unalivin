import { MONO_FONT, LAVENDER_LIGHT } from "@/constants/theme";

interface TechTagProps {
   label: string;
   accent?: string;
   size?: number;
}

const TechTag = ({
   label,
   accent = LAVENDER_LIGHT,
   size = 11,
}: TechTagProps) => (
   <span
      style={{
         fontFamily: MONO_FONT,
         fontSize: size,
         padding: "3px 8px",
         borderRadius: 6,
         background: `${accent}10`,
         color: accent,
         border: "1px solid transparent",
      }}
   >
      {label}
   </span>
);

export default TechTag;
