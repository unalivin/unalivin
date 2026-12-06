import { Hammer } from "lucide-react";
import { getSectionCopy } from "@data/sections";

const COPY = getSectionCopy("projects");

export const WipTag = () => (
   <span className="project-wip-tag">{COPY.card.wip}</span>
);

export const WipNotice = () => (
   <aside className="project-wip-notice">
      <span className="project-wip-notice-icon" aria-hidden="true">
         <Hammer size={16} />
      </span>
      <div className="project-wip-notice-text">
         <p className="project-wip-notice-title">{COPY.modal.wip.title}</p>
         <p className="project-wip-notice-body">{COPY.modal.wip.body}</p>
      </div>
   </aside>
);
