import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { LAVENDER_SOFT, TEXT_PRIMARY } from "@/constants/theme";
import { getOrgLogo } from "@utils/orgLogos";
import { ENTRY_INDENT, ENTRY_TEXT, LOGO_GAP, LOGO_TILE } from "./entryStyles";

const LOGO_SIZE = 30;
const LOGO_MAX_WIDTH = LOGO_TILE - 8;

const TILE: CSSProperties = {
   width: LOGO_TILE,
   height: LOGO_TILE,
   borderRadius: 12,
   background: "rgb(var(--ch-white) / 0.04)",
   border: "1px solid rgb(var(--ch-white) / 0.08)",
   display: "flex",
   alignItems: "center",
   justifyContent: "center",
   flexShrink: 0,
};
const META: CSSProperties = {
   fontSize: 11,
   padding: "2px 8px",
   whiteSpace: "nowrap",
};

export const EntryMeta = ({ children }: { children: ReactNode }) => (
   <span className="tag tag-purple" style={META}>
      {children}
   </span>
);

interface EntryHeaderProps {
   org: string;
   title: string;
   meta?: ReactNode;
   lines?: string[];
   fallbackIcon: LucideIcon;
   isMobile: boolean;
}

const EntryHeader = ({
   org,
   title,
   meta,
   lines = [],
   fallbackIcon: Fallback,
   isMobile,
}: Readonly<EntryHeaderProps>) => {
   const indent = isMobile ? 0 : ENTRY_INDENT;

   return (
      <>
         <div style={{ display: "flex", alignItems: "center", gap: LOGO_GAP }}>
            <div style={TILE}>
               {getOrgLogo(org, LOGO_SIZE, LOGO_MAX_WIDTH) ?? (
                  <Fallback
                     size={20}
                     color={LAVENDER_SOFT}
                     aria-hidden="true"
                  />
               )}
            </div>
            <h3
               style={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: isMobile ? 18 : 20,
                  fontWeight: 700,
                  lineHeight: 1.3,
                  letterSpacing: "-0.02em",
                  color: TEXT_PRIMARY,
               }}
            >
               {org}
            </h3>
            {!isMobile && meta}
         </div>

         <div
            style={{
               display: "flex",
               flexWrap: "wrap",
               alignItems: "center",
               columnGap: 8,
               rowGap: 6,
               marginTop: isMobile ? 10 : 4,
               marginLeft: indent,
            }}
         >
            <p
               style={{
                  color: LAVENDER_SOFT,
                  fontWeight: 600,
                  fontSize: isMobile ? 14 : 15,
                  lineHeight: 1.45,
               }}
            >
               {title}
            </p>
            {isMobile && meta}
         </div>

         {lines.map((line) => (
            <p
               key={line}
               style={{ ...ENTRY_TEXT, marginTop: 8, marginLeft: indent }}
            >
               {line}
            </p>
         ))}
      </>
   );
};

export default EntryHeader;
