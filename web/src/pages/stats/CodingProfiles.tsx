import { motion } from "motion/react";
import { Code } from "lucide-react";
import { getCodingPlatformStats } from "@data/achievements";
import { getSectionCopy } from "@data/sections";
import { staggerContainer, fadeInUp } from "@utils/animations";
import { LAVENDER_LIGHT } from "@/constants/theme";
import GitHubCard from "./GitHubCard";
import LeetCodeCard from "./LeetCodeCard";

const AREAS = '"github" "leetcode"';

const CodingProfiles = ({ githubUsername }: { githubUsername: string }) => {
   const stats = getCodingPlatformStats();
   const lc = stats.leetcode;
   const hasLeetCode =
      !!lc &&
      (Number(lc.problems_solved) > 0 ||
         Number(lc.contests) > 0 ||
         !!lc.best_rating);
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
            {hasLeetCode && <LeetCodeCard stats={stats.leetcode} />}
         </motion.div>
      </div>
   );
};

export default CodingProfiles;
