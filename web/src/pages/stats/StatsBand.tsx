import { useMemo } from "react";
import { motion } from "motion/react";
import { getCodingPlatformStats } from "@data/achievements";
import { getStatsCopy } from "@data/personal";
import { getSkills } from "@data/skills";
import {
   staggerContainer,
   staggerItem,
   VIEWPORT_MARGIN,
} from "@utils/animations";
import { TEXT_MUTED } from "@/constants/theme";
import AnimatedCounter from "@components/ui/AnimatedCounter";
import useBreakpoint from "@hooks/useBreakpoint";
import StatFigure from "./StatFigure";
import { CAPTION_STYLE } from "./statsTokens";
import {
   heat,
   nodes,
   rail,
   ruler,
   split,
   tiers,
   waffle,
   type Figure,
} from "./tileFigures";

interface Stat {
   value: string;
   label: string;
   note?: string;
   figure?: Figure;
}

interface Group {
   heading: string;
   stats: Stat[];
}

const FIGURE_DELAY = 0.3;
const FIGURE_STAGGER = 0.06;

const toCount = (raw: unknown): number => {
   const n = Number(raw);
   return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

const StatTile = ({
   stat,
   index,
   isMobile,
}: {
   stat: Stat;
   index: number;
   isMobile: boolean;
}) => (
   <motion.div
      variants={staggerItem}
      style={{
         display: "flex",
         flexDirection: "column",
         gap: 6,
         padding: isMobile ? "16px 14px" : "20px 18px",
         borderRadius: 16,
         border: "1px solid rgb(var(--ch-white) / 0.06)",
         background: "var(--color-bg-card)",
         minWidth: 0,
      }}
   >
      <StatFigure
         figure={stat.figure}
         delay={FIGURE_DELAY + index * FIGURE_STAGGER}
         height={isMobile ? 20 : 24}
      />
      <AnimatedCounter value={stat.value} />
      <span style={CAPTION_STYLE}>{stat.label}</span>
      {stat.note && (
         <span style={{ fontSize: 12, color: TEXT_MUTED, lineHeight: 1.4 }}>
            {stat.note}
         </span>
      )}
   </motion.div>
);

const StatGroup = ({
   heading,
   stats,
   isMobile,
}: Group & { isMobile: boolean }) => (
   <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <h3 className="dashed-rule">{heading}</h3>
      <motion.div
         variants={staggerContainer}
         initial="hidden"
         whileInView="visible"
         viewport={{ once: true, margin: VIEWPORT_MARGIN }}
         style={{
            display: "grid",
            gridTemplateColumns: isMobile
               ? "repeat(2, minmax(0, 1fr))"
               : "repeat(auto-fit, minmax(170px, 1fr))",
            gap: isMobile ? 12 : 16,
         }}
      >
         {stats.map((stat, index) => (
            <StatTile
               key={stat.label}
               stat={stat}
               index={index}
               isMobile={isMobile}
            />
         ))}
      </motion.div>
   </div>
);

const StatsBand = () => {
   const { isMobile } = useBreakpoint();
   const { headings } = getStatsCopy();

   const groups = useMemo(() => {
      const { github, leetcode } = getCodingPlatformStats();

      const activity: Stat[] = [];
      const addActivity = (
         value: number,
         label: string,
         figure: Figure | undefined,
         note?: string,
      ) => {
         if (value > 0)
            activity.push({ value: String(value), label, note, figure });
      };
      const languages = getSkills().languages?.length ?? 0;
      const streak = toCount(github?.longest_streak);
      addActivity(
         toCount(github?.contributions),
         "Contributions",
         undefined,
         "GitHub, last year",
      );
      addActivity(
         toCount(github?.pull_requests),
         "Pull requests",
         rail(toCount(github?.pull_requests)),
         "GitHub",
      );
      addActivity(streak, "Longest streak", nodes(streak), "Days on GitHub");
      addActivity(languages, "Languages", nodes(languages), "Used in my work");

      const competitive: Stat[] = [];
      const solved = leetcode?.solved_by_difficulty;
      const split3 = solved ? [solved.easy, solved.medium, solved.hard] : [];
      const ratings = (leetcode?.rating_history ?? []).map(
         ([, rating]) => rating,
      );
      const contests = toCount(leetcode?.contests);
      const addCompetitive = (
         value: number,
         label: string,
         figure: Figure | undefined,
         note?: string,
      ) => {
         if (value > 0)
            competitive.push({ value: String(value), label, note, figure });
      };
      addCompetitive(
         toCount(leetcode?.problems_solved),
         "Problems solved",
         tiers(split3),
         "LeetCode",
      );
      addCompetitive(
         toCount(leetcode?.hard_solved),
         "Hard problems solved",
         tiers(split3),
         "The hardest LeetCode tier",
      );
      addCompetitive(
         contests,
         "Contests played",
         waffle(
            ratings.length === contests ? heat(ratings) : split(contests, 0),
         ),
         leetcode?.best_contest_rank
            ? `Best finish: rank ${leetcode.best_contest_rank}`
            : undefined,
      );
      addCompetitive(
         toCount(leetcode?.best_rating),
         "LeetCode rating",
         ruler(Number.parseFloat(leetcode?.top_percentage ?? "")),
         leetcode?.badge,
      );

      return [
         { heading: "Activity", stats: activity },
         { heading: headings.competitive, stats: competitive },
      ].filter((group) => group.stats.length > 0);
   }, [headings.competitive]);

   if (groups.length === 0) return null;

   return (
      <div
         style={{
            display: "flex",
            flexDirection: "column",
            gap: isMobile ? 32 : 44,
            marginBottom: isMobile ? 48 : 64,
         }}
      >
         {groups.map((group) => (
            <StatGroup
               key={group.heading}
               heading={group.heading}
               stats={group.stats}
               isMobile={isMobile}
            />
         ))}
      </div>
   );
};

export default StatsBand;
