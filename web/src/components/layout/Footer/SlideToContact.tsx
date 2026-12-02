import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { ArrowRight, Mail } from "lucide-react";
import { getUiCopy } from "@data/ui";
import "./slide-to-contact.css";

const COPY = getUiCopy().footer;

const KNOB = 44;
const PAD = 4;
const COMMIT = 0.85;
const SPRING = { type: "spring", stiffness: 520, damping: 38 } as const;

const SlideToContact = ({ href }: { href: string }) => {
   const trackRef = useRef<HTMLAnchorElement>(null);
   const draggedRef = useRef(false);
   const resetRef = useRef<ReturnType<typeof setTimeout> | undefined>(
      undefined,
   );
   const [maxX, setMaxX] = useState(0);
   const [sent, setSent] = useState(false);
   const [armed, setArmed] = useState(false);
   const x = useMotionValue(0);
   const labelOpacity = useTransform(x, [0, Math.max(maxX * 0.6, 1)], [1, 0]);
   const fill = useTransform(x, (v) => (maxX ? (v + KNOB) / (maxX + KNOB) : 0));

   useEffect(() => {
      const track = trackRef.current;
      if (!track) return;
      const observer = new ResizeObserver(() =>
         setMaxX(track.clientWidth - KNOB - PAD * 2),
      );
      observer.observe(track);
      return () => observer.disconnect();
   }, []);

   useEffect(() => {
      const track = trackRef.current;
      if (!track) return;
      const observer = new IntersectionObserver(
         (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            setArmed(true);
            observer.disconnect();
         },
         { rootMargin: "400px 0px" },
      );
      observer.observe(track);
      return () => observer.disconnect();
   }, []);

   useEffect(() => () => clearTimeout(resetRef.current), []);

   const onDragEnd = () => {
      if (x.get() >= maxX * COMMIT) {
         void animate(x, maxX, SPRING);
         setSent(true);
         globalThis.location.href = href;
         clearTimeout(resetRef.current);
         resetRef.current = setTimeout(() => {
            setSent(false);
            void animate(x, 0, SPRING);
         }, 1400);
      } else {
         void animate(x, 0, SPRING);
      }
   };

   return (
      <a
         ref={trackRef}
         href={href}
         className="slide-contact"
         aria-label={COPY.slide_label}
         onPointerDownCapture={() => {
            draggedRef.current = false;
         }}
         onClick={(e) => {
            if (draggedRef.current) {
               e.preventDefault();
               draggedRef.current = false;
            }
         }}
      >
         <motion.span
            aria-hidden="true"
            className="slide-contact-fill"
            style={{ scaleX: fill }}
         />
         <motion.span
            aria-hidden="true"
            className="slide-contact-label"
            style={{ opacity: labelOpacity }}
         >
            {COPY.slide}
            <ArrowRight size={13} />
         </motion.span>
         {sent && (
            <span className="slide-contact-sent" aria-live="polite">
               {COPY.slide_sent}
            </span>
         )}
         {armed ? (
            <motion.span
               aria-hidden="true"
               className="slide-contact-knob"
               drag="x"
               dragConstraints={{ left: 0, right: maxX }}
               dragElastic={0.04}
               dragMomentum={false}
               style={{ x }}
               onDragStart={() => {
                  draggedRef.current = true;
               }}
               onDragEnd={onDragEnd}
            >
               <Mail size={18} />
            </motion.span>
         ) : (
            <span aria-hidden="true" className="slide-contact-knob">
               <Mail size={18} />
            </span>
         )}
      </a>
   );
};

export default SlideToContact;
