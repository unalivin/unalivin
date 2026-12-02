import { Trophy } from "lucide-react";
import type { CodingPlatformStat } from "@/types";
import { getStatsCopy } from "@data/personal";
import { newTabLabel } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { LAVENDER_LIGHT } from "@/constants/theme";
import ActivityCurve from "./ActivityCurve";
import RatingCurve from "./RatingCurve";
import SplitBar from "./SplitBar";
import { DIFFICULTY_SHADES } from "./statsTokens";
import { Metrics, WideProfileCard } from "./WideProfileCard";

const COPY = getStatsCopy().platforms.leetcode;
const LEVELS = ["easy", "medium", "hard"] as const;

interface LeetCodeCardProps {
   stats: CodingPlatformStat;
}

const LeetCodeCard = ({ stats }: Readonly<LeetCodeCardProps>) => {
   const solved = stats.solved_by_difficulty;
   const meta = [
      stats.badge,
      Number.parseFloat(stats.top_percentage ?? "0") > 0 &&
         fillTemplate(COPY.top, { top: stats.top_percentage }),
   ]
      .filter(Boolean)
      .join(" | ");

   return (
      <WideProfileCard
         area="leetcode"
         icon={
            <Trophy
               size={18}
               style={{ color: LAVENDER_LIGHT }}
               aria-hidden="true"
            />
         }
         label={COPY.label}
         color={LAVENDER_LIGHT}
         meta={meta}
         href={stats.url}
         linkLabel={newTabLabel(
            fillTemplate(COPY.profile_label, { username: stats.username }),
         )}
      >
         <Metrics
            items={[
               { value: stats.best_rating ?? "", label: COPY.best_rating },
               {
                  value: stats.problems_solved ?? "",
                  label: COPY.problems_solved,
               },
               { value: stats.contests ?? "", label: COPY.contests },
            ]}
         />
         {(stats.rating_history?.length ?? 0) >= 2 ? (
            <RatingCurve
               history={stats.rating_history ?? []}
               color={LAVENDER_LIGHT}
            />
         ) : (
            stats.submission_weeks?.some((n) => n > 0) && (
               <ActivityCurve
                  weeks={stats.submission_weeks}
                  color={LAVENDER_LIGHT}
                  caption="Submissions per week, last year"
               />
            )
         )}
         {solved && solved.easy + solved.medium + solved.hard > 0 && (
            <SplitBar
               heading={COPY.difficulty}
               segments={LEVELS.map((key) => ({
                  key,
                  label: COPY[key],
                  weight: solved[key],
                  display: String(solved[key]),
                  color: DIFFICULTY_SHADES[key],
               }))}
            />
         )}
      </WideProfileCard>
   );
};

export default LeetCodeCard;
