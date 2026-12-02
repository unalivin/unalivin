import { useMemo } from "react";
import { motion, type Variants } from "motion/react";
import { getAbout } from "@data/personal";
import { getSectionCopy } from "@data/sections";
import {
   staggerContainer,
   fadeInLeft,
   fadeInRight,
   fadeInUp,
} from "@utils/animations";
import { TEXT_PRIMARY, TEXT_SECONDARY, MAX_WIDTH } from "@/constants/theme";
import DevAvatar from "@components/ui/DevAvatar";
import useBreakpoint from "@hooks/useBreakpoint";
import PageSection from "@components/layout/PageSection";
import CharacterReveal from "@components/ui/CharacterReveal";
import HighlightCard from "./HighlightCard";
import QuickFacts from "./QuickFacts";

const HIGHLIGHT_STAGGER_S = 0.08;
const HIGHLIGHT_LEAD_S = 0.15;
const highlightsContainer: Variants = {
   hidden: {},
   visible: {
      transition: {
         staggerChildren: HIGHLIGHT_STAGGER_S,
         delayChildren: HIGHLIGHT_LEAD_S,
      },
   },
};

const About = () => {
   const aboutInfo = getAbout();
   const story = (aboutInfo.story ?? "")
      .split(/\n{2,}/)
      .map((x) => x.trim())
      .filter(Boolean);
   const { title, subtitle } = getSectionCopy("about");
   const { isMobile } = useBreakpoint();

   const highlights = useMemo(
      () => [
         aboutInfo.current_role,
         aboutInfo.languages,
         aboutInfo.specialization,
         aboutInfo.availability,
      ],
      [aboutInfo],
   );

   return (
      <PageSection id="about" title={title} subtitle={subtitle}>
         <div style={{ maxWidth: MAX_WIDTH, margin: "0 auto" }}>
            <motion.div
               style={{
                  display: "grid",
                  gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                  gap: isMobile ? 32 : 56,
                  alignItems: "center",
               }}
               variants={staggerContainer}
            >
               <motion.div
                  variants={fadeInLeft}
                  style={{ display: "flex", justifyContent: "center" }}
               >
                  <div
                     style={
                        isMobile
                           ? {
                                width: 256,
                                height: 256,
                                transform: "scale(0.8)",
                                transformOrigin: "top left",
                             }
                           : undefined
                     }
                  >
                     <DevAvatar />
                  </div>
               </motion.div>

               <motion.div variants={fadeInRight}>
                  <CharacterReveal
                     text={aboutInfo.greeting.replace(/^[^\s]+\s/, "")}
                     as="h3"
                     style={{
                        fontSize: isMobile ? 22 : 28,
                        fontWeight: 700,
                        color: TEXT_PRIMARY,
                        marginBottom: 16,
                        lineHeight: 1.2,
                     }}
                  />

                  <motion.div
                     variants={highlightsContainer}
                     style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                     }}
                  >
                     {highlights.map((text, i) => (
                        <HighlightCard
                           key={text}
                           text={text}
                           index={i}
                           isMobile={isMobile}
                        />
                     ))}
                  </motion.div>
               </motion.div>
            </motion.div>

            {story.length > 0 && (
               <motion.div
                  variants={fadeInUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-60px" }}
                  style={{
                     maxWidth: 760,
                     margin: isMobile ? "36px auto 0" : "56px auto 0",
                     display: "flex",
                     flexDirection: "column",
                     gap: 16,
                  }}
               >
                  {story.map((para) => (
                     <p
                        key={para.slice(0, 40)}
                        style={{
                           color: TEXT_SECONDARY,
                           fontSize: isMobile ? 15 : 16.5,
                           lineHeight: 1.7,
                           margin: 0,
                        }}
                     >
                        {para}
                     </p>
                  ))}
               </motion.div>
            )}

            <QuickFacts isMobile={isMobile} />
         </div>
      </PageSection>
   );
};

export default About;
