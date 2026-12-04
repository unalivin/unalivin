import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { staggerContainer } from "@utils/animations";
import usePauseOffscreen, { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import { MONO_FONT, TEXT_PRIMARY } from "@/constants/theme";
import { getUiCopy } from "@data/ui";
import { getName } from "@data/personal";
import { fillTemplate } from "@utils/fillTemplate";
import FooterEndNote from "./FooterEndNote";
import FooterSocial from "./FooterSocial";

const COPY = getUiCopy().footer;
const CURRENT_YEAR = new Date().getFullYear();

const KONAMI: string[] = [
   "ArrowUp",
   "ArrowUp",
   "ArrowDown",
   "ArrowDown",
   "ArrowLeft",
   "ArrowRight",
   "ArrowLeft",
   "ArrowRight",
   "b",
   "a",
].map((key) => key.toLowerCase());
const KONAMI_CODE = KONAMI.join(" ");
const MODIFIER_KEYS = new Set(["shift", "capslock"]);

const Footer = () => {
   const [easterEgg, setEasterEgg] = useState(false);
   const footerRef = useRef<HTMLElement>(null);
   usePauseOffscreen(footerRef, SECTION_MARGIN);

   useEffect(() => {
      let recent: string[] = [];
      const handleKey = (e: KeyboardEvent) => {
         const key = e.key?.toLowerCase();
         if (!key || MODIFIER_KEYS.has(key)) return;
         recent = [...recent, key].slice(-KONAMI.length);
         if (recent.join(" ") === KONAMI_CODE) {
            setEasterEgg(true);
            recent = [];
         }
      };
      globalThis.addEventListener("keydown", handleKey);
      return () => globalThis.removeEventListener("keydown", handleKey);
   }, []);

   return (
      <footer ref={footerRef} style={{ position: "relative" }}>
         <motion.div
            style={{
               display: "flex",
               flexDirection: "column",
               gap: 16,
               padding: "40px 24px 24px",
               maxWidth: 1280,
               margin: "0 auto",
            }}
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
         >
            <FooterEndNote>
               <FooterSocial />
            </FooterEndNote>

            {easterEgg && (
               <motion.div
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  style={{
                     padding: "8px 16px",
                     borderRadius: 10,
                     background: "rgb(var(--ch-white) / 0.08)",
                     border: "1px solid transparent",
                     fontFamily: MONO_FONT,
                     fontSize: 12,
                     color: TEXT_PRIMARY,
                     textAlign: "center",
                     alignSelf: "center",
                  }}
               >
                  {COPY.easter_egg}
               </motion.div>
            )}

            <div className="footer-legal">
               <p>
                  {fillTemplate(COPY.copyright, {
                     year: CURRENT_YEAR,
                     name: getName(),
                  })}
               </p>
               <p>{COPY.disclaimer}</p>
            </div>
         </motion.div>
      </footer>
   );
};

export default Footer;
