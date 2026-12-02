import { lazy, Suspense, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Download, FileText } from "lucide-react";
import {
   getHeadline,
   getHeroGreeting,
   getIntro,
   getName,
   getResumeUrl,
   getRoleLabel,
   getUiCopy,
} from "@data/copyShell";
import { LAVENDER_LIGHT, MONO_FONT, TEXT_SECONDARY } from "@/constants/theme";
import ErrorBoundary from "@components/common/ErrorBoundary";
import ProximityText from "@components/ui/ProximityText";
import MakerMark from "@components/ui/MakerMark";
import useBreakpoint from "@hooks/useBreakpoint";
import useSectionNavigation from "@hooks/useSectionNavigation";
import HeroSocial from "./HeroSocial";
import HeroTagline from "./HeroTagline";
import { passThroughTransform } from "@utils/animations";
import { useIntroDone } from "@utils/introState";
import {
   HEADLINE_FIT_STYLE,
   HEADLINE_MASK_STYLE,
   heroContainer,
   heroHeadline,
   heroHeadlineLine,
   heroIntro,
   heroLabel,
   heroLogo,
   heroRow,
} from "./heroMotion";

const HeroLatest = lazy(() => import("./HeroLatest"));
const CvViewerModal = lazy(
   () => import("@components/ui/CvViewerModal/CvViewerModal"),
);
const RESUME_URL = getResumeUrl();
const COPY = getUiCopy().hero;
const NBSP = "\u00A0";
const CTA_TAP = { scale: 0.97 };

const OMIT_LINE = <></>;

const CV_LOAD_FAILED = (
   <div role="alert">
      <p style={{ color: TEXT_SECONDARY }}>{getUiCopy().cv.load_failed}</p>
      <button
         type="button"
         className="btn-outline"
         onClick={() => globalThis.location.reload()}
         style={{ marginTop: 12 }}
      >
         {getUiCopy().common.reload}
      </button>
   </div>
);

const HeroLatestPlaceholder = () => {
   const { isMobile } = useBreakpoint();
   return (
      <div
         aria-hidden="true"
         style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            alignItems: "center",
            justifyContent: "center",
            gap: isMobile ? 4 : 14,
         }}
      >
         <span style={{ fontFamily: MONO_FONT, fontSize: 11 }}>{NBSP}</span>
         <span style={{ fontSize: 14, lineHeight: 1.6, minHeight: 44 }}>
            {NBSP}
         </span>
      </div>
   );
};

const HeroContent = () => {
   const [cvOpen, setCvOpen] = useState(false);
   const [cvLoaded, setCvLoaded] = useState(false);

   const name = getName();
   const intro = getIntro();
   const roleLabel = getRoleLabel();
   const headline = getHeadline();
   const greeting = getHeroGreeting();

   const { navigateToSection } = useSectionNavigation();
   const introDone = useIntroDone();

   return (
      <motion.div
         className="relative z-10 flex flex-col items-center text-center px-6 pt-24 pb-24 md:pt-20 gap-5 md:gap-6 w-full max-w-4xl mx-auto"
         variants={heroContainer}
         initial="hidden"
         animate={introDone ? "visible" : "hidden"}
      >
         <motion.div variants={heroLogo}>
            <MakerMark size="clamp(48px, 8vw, 64px)" animated />
         </motion.div>

         <motion.div variants={heroLabel}>
            <span className="badge-pill hero-role">
               <span
                  className="animate-glow-pulse"
                  style={{
                     width: 8,
                     height: 8,
                     borderRadius: "50%",
                     background: LAVENDER_LIGHT,
                     flexShrink: 0,
                  }}
               />
               <span>{roleLabel}</span>
            </span>
         </motion.div>

         <HeroTagline />

         <motion.h1
            className="display-heading @container w-full leading-[1.06] text-text-primary"
            style={{ fontSize: "clamp(2rem, 0.9rem + 3.5vw, 3.75rem)" }}
            variants={heroHeadline}
         >
            <span style={HEADLINE_MASK_STYLE}>
               <motion.span
                  className="block text-balance"
                  variants={heroHeadlineLine}
               >
                  {greeting}{" "}
                  <span
                     className="font-signature"
                     style={{ color: LAVENDER_LIGHT }}
                  >
                     {name}
                  </span>
                  {"."}
               </motion.span>
            </span>
            <span style={HEADLINE_MASK_STYLE}>
               <motion.span
                  className="block text-balance text-text-secondary"
                  style={HEADLINE_FIT_STYLE}
                  variants={heroHeadlineLine}
               >
                  <ProximityText text={headline} />
               </motion.span>
            </span>
         </motion.h1>

         <motion.p
            className="text-base md:text-lg"
            style={{ color: TEXT_SECONDARY, maxWidth: 680, lineHeight: 1.6 }}
            variants={heroIntro}
         >
            {intro}
         </motion.p>

         <ErrorBoundary fallback={OMIT_LINE}>
            <Suspense fallback={<HeroLatestPlaceholder />}>
               <HeroLatest />
            </Suspense>
         </ErrorBoundary>

         <motion.div
            className="hero-actions grid w-full max-w-sm items-center gap-3 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-4"
            variants={heroRow}
         >
            <motion.button
               onClick={() => navigateToSection("projects")}
               className="btn-primary col-span-2 inline-flex items-center justify-center gap-2 text-sm sm:col-span-1"
               whileTap={CTA_TAP}
               transformTemplate={passThroughTransform}
            >
               {COPY.projects_cta}
               <ArrowDownRight size={16} aria-hidden="true" />
            </motion.button>
            {RESUME_URL && (
               <motion.button
                  onClick={() => {
                     setCvLoaded(true);
                     setCvOpen(true);
                  }}
                  className="btn-outline inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold"
                  style={{ paddingInline: 16 }}
                  whileTap={CTA_TAP}
                  transformTemplate={passThroughTransform}
                  aria-haspopup="dialog"
               >
                  <FileText size={15} aria-hidden="true" />
                  {COPY.cv_cta}
               </motion.button>
            )}
            {RESUME_URL && (
               <motion.a
                  href={RESUME_URL}
                  download
                  className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
                  whileTap={CTA_TAP}
                  transformTemplate={passThroughTransform}
               >
                  <Download size={15} aria-hidden="true" />
                  {COPY.pdf_cta}
               </motion.a>
            )}
         </motion.div>

         <HeroSocial />

         {cvLoaded && (
            <ErrorBoundary fallback={CV_LOAD_FAILED}>
               <Suspense fallback={null}>
                  <CvViewerModal
                     isOpen={cvOpen}
                     onClose={() => setCvOpen(false)}
                  />
               </Suspense>
            </ErrorBoundary>
         )}
      </motion.div>
   );
};

export default HeroContent;
