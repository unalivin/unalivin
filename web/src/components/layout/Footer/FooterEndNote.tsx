import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { getContactOptions } from "@data/contact";
import { getUiCopy } from "@data/ui";
import useMotionPreference from "@hooks/useMotionPreference";
import useBreakpoint from "@hooks/useBreakpoint";
import useCopyFeedback, { type CopyResult } from "@hooks/useCopyFeedback";
import AccentText from "@components/ui/AccentText";
import { fillTemplate } from "@utils/fillTemplate";
import SlideToContact from "./SlideToContact";
import "./footer-end-note.css";

const COPY = getUiCopy().footer;

const HOLD_MS = 650;
const RING = 2 * Math.PI * 9;

const HOLD_LABEL: Record<CopyResult, string> = {
   copied: COPY.copied,
   failed: COPY.copy_failed,
};

const HoldToCopy = ({ email }: { email: string }) => {
   const { reducedMotion } = useMotionPreference();
   const progress = useMotionValue(0);
   const dashOffset = useTransform(progress, (p) => RING * (1 - p));
   const feedback = useCopyFeedback(1800, (ended) => {
      if (ended === "copied") progress.set(0);
   });
   const copied = feedback.state === "copied";
   const runRef = useRef<ReturnType<typeof animate> | null>(null);
   const heldRef = useRef(false);

   useEffect(() => () => runRef.current?.stop(), []);

   const copy = async () => {
      if ((await feedback.copy(email)) === "failed")
         animate(progress, 0, { duration: 0.2 });
   };

   const start = () => {
      heldRef.current = false;
      if (copied) return;
      runRef.current?.stop();
      runRef.current = animate(progress, 1, {
         duration: reducedMotion ? 0 : HOLD_MS / 1000,
         ease: "linear",
         onComplete: () => {
            heldRef.current = true;
            void copy();
         },
      });
   };
   const cancel = () => {
      if (copied) return;
      runRef.current?.stop();
      animate(progress, 0, { duration: 0.2 });
   };
   const copyOnClick = () => {
      if (heldRef.current) {
         heldRef.current = false;
         return;
      }
      if (!copied) void copy();
   };

   return (
      <button
         type="button"
         className="hold-copy"
         onClick={copyOnClick}
         onPointerDown={start}
         onPointerUp={cancel}
         onPointerLeave={cancel}
         onPointerCancel={cancel}
         onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            if (!e.repeat) start();
         }}
         onKeyUp={(e) => {
            if (e.key === "Enter" || e.key === " ") cancel();
         }}
         onContextMenu={(e) => e.preventDefault()}
      >
         <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <circle
               cx="11"
               cy="11"
               r="9"
               fill="none"
               stroke="rgba(255,255,255,0.12)"
               strokeWidth="2"
            />
            <motion.circle
               cx="11"
               cy="11"
               r="9"
               fill="none"
               stroke="var(--color-accent-cyan)"
               strokeWidth="2"
               strokeLinecap="round"
               strokeDasharray={RING}
               style={{
                  strokeDashoffset: dashOffset,
                  rotate: -90,
                  originX: "50%",
                  originY: "50%",
               }}
            />
         </svg>
         <span aria-live="polite">
            {feedback.state === "idle"
               ? fillTemplate(COPY.hold_copy, { email })
               : HOLD_LABEL[feedback.state]}
         </span>
      </button>
   );
};

const FooterEndNote = ({ children }: { children?: React.ReactNode }) => {
   const emailOption = getContactOptions().find((option) =>
      option.link.startsWith("mailto:"),
   );
   const email = emailOption?.value ?? "";
   const { isMobile } = useBreakpoint();

   return (
      <div className="footer-endnote">
         <p className="display-heading footer-endnote-line">
            <AccentText text={COPY.end_line} />
         </p>
         <div className="footer-actions">
            {email && isMobile && emailOption && (
               <SlideToContact href={emailOption.link} />
            )}
            {email && !isMobile && <HoldToCopy email={email} />}
            {children}
         </div>
      </div>
   );
};

export default FooterEndNote;
