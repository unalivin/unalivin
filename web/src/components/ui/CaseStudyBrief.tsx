import type { CSSProperties, ReactNode } from "react";
import { Crosshair, GitBranch, Hammer, TrendingUp } from "lucide-react";
import type { CaseStudy } from "@/types";
import { getUiCopy } from "@data/ui";
import "./case-study-brief.css";

const COPY = getUiCopy().case_study;

interface CaseStudyBriefProps {
   brief: CaseStudy;
   accent: string;
   inspect?: ReactNode;
}

const Row = ({
   icon,
   label,
   children,
   highlight = false,
}: {
   icon: ReactNode;
   label: string;
   children: ReactNode;
   highlight?: boolean;
}) => (
   <div className={`case-brief-row${highlight ? " is-outcome" : ""}`}>
      <dt>
         <span aria-hidden="true">{icon}</span>
         {label}
      </dt>
      <dd>{children}</dd>
   </div>
);

const CaseStudyBrief = ({ brief, accent, inspect }: CaseStudyBriefProps) => (
   <dl
      className="case-brief"
      style={{ "--brief-accent": accent } as CSSProperties}
   >
      <Row icon={<Crosshair size={13} />} label={COPY.problem}>
         {brief.problem}
      </Row>
      <Row icon={<Hammer size={13} />} label={COPY.built}>
         {brief.built}
      </Row>
      <Row icon={<GitBranch size={13} />} label={COPY.decisions}>
         <ul>
            {brief.decisions.map((decision) => (
               <li key={decision}>{decision}</li>
            ))}
         </ul>
      </Row>
      <Row icon={<TrendingUp size={13} />} label={COPY.outcome} highlight>
         {brief.outcome}
      </Row>
      {inspect && (
         <div className="case-brief-row case-brief-inspect">
            <dt>{COPY.inspect}</dt>
            <dd>{inspect}</dd>
         </div>
      )}
   </dl>
);

export default CaseStudyBrief;
