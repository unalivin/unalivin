import { motion } from "motion/react";
import { Code } from "lucide-react";
import { getCodingPlatformStats } from "@data/achievements";
import { getSectionCopy } from "@data/sections";
import { staggerContainer, fadeInUp } from "@utils/animations";
import { LAVENDER_LIGHT } from "@/constants/theme";
import GitHubCard from "./GitHubCard";

const AREAS = '"github"';

const CodingProfiles = ({ githubUsername }: { githubUsername: string }) => {
   const stats = getCodingPlatformStats();
   return (
      <div style={{ marginTop: 48 }}>
         <motion.div className="subsection-heading" variants={fadeInUp}>
            <Code
               size={22}
               style={{ color: LAVENDER_LIGHT }}
               aria-hidden="true"
            />
            <h3>{getSectionCopy("stats").subsections.platforms}</h3>
         </motion.div>

         <motion.div
            variants={staggerContainer}
            style={{
               display: "grid",
               gridTemplateColumns: "minmax(0, 1fr)",
               gridTemplateAreas: AREAS,
               gap: 12,
            }}
         >
            <GitHubCard username={githubUsername} stats={stats.github} />
         </motion.div>
      </div>
   );
};

export default CodingProfiles;
