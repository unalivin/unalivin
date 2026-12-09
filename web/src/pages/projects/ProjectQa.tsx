import { FlaskConical } from "lucide-react";
import { getSectionCopy } from "@data/sections";

const COPY = getSectionCopy("projects");

export const QaTag = () => (
   <span className="project-qa-tag">{COPY.card.qa}</span>
);

export const QaNotice = () => (
   <aside className="project-qa-notice">
      <span className="project-qa-notice-icon" aria-hidden="true">
         <FlaskConical size={16} />
      </span>
      <div className="project-qa-notice-text">
         <p className="project-qa-notice-title">{COPY.modal.qa.title}</p>
         <p className="project-qa-notice-body">{COPY.modal.qa.body}</p>
      </div>
   </aside>
);
