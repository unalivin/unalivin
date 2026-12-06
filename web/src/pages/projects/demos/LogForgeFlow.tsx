import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useInView } from "motion/react";
import { getLogForgeDemoCopy } from "@data/demos";
import useMotionPreference from "@hooks/useMotionPreference";
import type { LogForgeStageId } from "@/types";
import LogIcon from "../covers/logforge/icons";
import type { LogIconName } from "../covers/logforge/icons";
import type { ProjectDemoProps } from "./demoRegistry";
import {
   INITIAL_FLOW,
   advanceStage,
   nextDelay,
   pickStage,
   type FlowState,
} from "./flowAutoplay";
import "./logforge-flow.css";

const COPY = getLogForgeDemoCopy();
const STAGES = COPY.stages;
const STEP_MS = 4600;
const IDLE_MS = 4000;
const IN_VIEW = { amount: 0.5 } as const;

const STAGE_ICONS: Record<LogForgeStageId, LogIconName> = {
   ingest: "file",
   parse: "parse",
   protect: "redact",
   store: "database",
   detect: "pulse",
   respond: "bell",
};

const LogForgeFlow = ({ accent }: ProjectDemoProps) => {
   const { reducedMotion } = useMotionPreference();
   const frameRef = useRef<HTMLDivElement>(null);
   const inView = useInView(frameRef, IN_VIEW);
   const playing = inView && !reducedMotion;
   const [session, setSession] = useState({ playing, flow: INITIAL_FLOW });
   if (session.playing !== playing) {
      setSession({ playing, flow: INITIAL_FLOW });
   }
   const flow = session.flow;
   const setFlow = (update: (state: FlowState) => FlowState) =>
      setSession((state) => ({ ...state, flow: update(state.flow) }));

   useEffect(() => {
      if (!playing) return;
      const id = setTimeout(
         () => setFlow((state) => advanceStage(state, STAGES.length)),
         nextDelay(flow, {
            stepMs: STEP_MS,
            idleMs: IDLE_MS,
            now: Date.now(),
         }),
      );
      return () => clearTimeout(id);
   }, [playing, flow]);

   const pick = useCallback((index: number) => {
      setFlow(() => pickStage(index, Date.now()));
   }, []);

   const stage = STAGES[flow.stage];
   const progress = flow.stage / (STAGES.length - 1);

   return (
      <div
         ref={frameRef}
         role="group"
         aria-label={COPY.summary}
         className="lf-flow"
         style={{ "--lf-accent": accent } as CSSProperties}
      >
         <div role="group" aria-label={COPY.stage_label} className="lf-rail">
            <span className="lf-track" aria-hidden="true">
               <span
                  className="lf-track-fill"
                  style={{ transform: `scaleX(${progress})` }}
               />
            </span>
            {STAGES.map((item, index) => (
               <button
                  key={item.id}
                  type="button"
                  aria-pressed={index === flow.stage}
                  className="lf-step"
                  data-active={index === flow.stage || undefined}
                  data-done={index < flow.stage || undefined}
                  onClick={() => pick(index)}
               >
                  <span className="lf-step-icon">
                     <LogIcon name={STAGE_ICONS[item.id]} size={16} />
                  </span>
                  <span className="lf-step-label">{item.title}</span>
               </button>
            ))}
         </div>

         <div key={stage.id} className="lf-detail" aria-live="polite">
            <p className="lf-caption">{stage.caption}</p>
            <ol className="lf-lines">
               {stage.lines.map((line, index) => (
                  <li
                     key={`${line.kind}-${line.text}`}
                     className={`lf-line lf-line--${line.kind}`}
                     style={{ "--lf-i": index } as CSSProperties}
                  >
                     <span className="lf-marker" aria-hidden="true" />
                     <code>{line.text}</code>
                  </li>
               ))}
            </ol>
         </div>

         <p className="lf-footnote">{COPY.footnote}</p>
      </div>
   );
};

export default LogForgeFlow;
