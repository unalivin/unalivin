import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa6";
import type { CodingPlatformStat } from "@/types";
import { getStatsCopy } from "@data/personal";
import { newTabLabel } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { formatCount } from "@utils/format";
import { MONO_FONT, TEXT_MUTED, TEXT_PRIMARY } from "@/constants/theme";
import ContributionCalendar from "./ContributionCalendar";
import { loadContributions } from "./calendarData";
import SplitBar from "./SplitBar";
import { languageColor } from "./statsTokens";
import { Metrics, WideProfileCard } from "./WideProfileCard";

const COPY = getStatsCopy().platforms.github;

interface GitHubCardProps {
   username: string;
   stats?: CodingPlatformStat;
}

interface LiveNumbers {
   contributions: number;
   pull_requests: number;
   longest_streak: number;
}

const longestRun = (counts: number[]) => {
   let best = 0;
   let run = 0;
   for (const c of counts) {
      run = c > 0 ? run + 1 : 0;
      best = Math.max(best, run);
   }
   return best;
};

const useLiveNumbers = (username: string, enabled: boolean) => {
   const [live, setLive] = useState<LiveNumbers | null>(null);
   useEffect(() => {
      if (!enabled) return;
      let on = true;
      const controller = new AbortController();
      const prs = fetch(
         `https://api.github.com/search/issues?q=author:${encodeURIComponent(username)}+type:pr&per_page=1`,
         { signal: controller.signal },
      )
         .then((r) => (r.ok ? r.json() : null))
         .then((j: { total_count?: number } | null) => j?.total_count ?? 0)
         .catch(() => 0);
      Promise.all([loadContributions(username), prs])
         .then(([days, pull_requests]) => {
            if (!on) return;
            const counts = days.map((d) => d.count);
            setLive({
               contributions: counts.reduce((a, b) => a + b, 0),
               pull_requests,
               longest_streak: longestRun(counts),
            });
         })
         .catch(() => undefined);
      return () => {
         on = false;
         controller.abort();
      };
   }, [username, enabled]);
   return live;
};

const GitHubCard = ({ username, stats }: Readonly<GitHubCardProps>) => {
   const languages = stats?.languages ?? [];
   const synced =
      (stats?.contributions ?? 0) > 0 ||
      (stats?.pull_requests ?? 0) > 0 ||
      (stats?.longest_streak ?? 0) > 0;
   const live = useLiveNumbers(username, !synced);
   const shown = synced ? stats : live ? { ...stats, ...live } : stats;

   return (
      <WideProfileCard
         area="github"
         icon={
            <FaGithub size={18} style={{ color: TEXT_PRIMARY }} aria-hidden />
         }
         label={COPY.label}
         color={TEXT_PRIMARY}
         meta={`@${username}`}
         href={stats?.url ?? `https://github.com/${username}`}
         linkLabel={newTabLabel(fillTemplate(COPY.profile_label, { username }))}
      >
         {shown && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
               <Metrics
                  items={[
                     {
                        value: formatCount(shown.contributions ?? 0),
                        label: COPY.contributions,
                     },
                     {
                        value: formatCount(shown.pull_requests ?? 0),
                        label: COPY.pull_requests,
                     },
                     {
                        value: fillTemplate(COPY.streak_value, {
                           days: shown.longest_streak ?? 0,
                        }),
                        label: COPY.longest_streak,
                     },
                  ]}
               />
               {synced && stats?.fetched && (
                  <span
                     style={{
                        fontFamily: MONO_FONT,
                        fontSize: 11,
                        color: TEXT_MUTED,
                     }}
                  >
                     {fillTemplate(COPY.updated, { date: stats.fetched })}
                  </span>
               )}
            </div>
         )}
         <ContributionCalendar username={username} />
         {languages.length > 0 && (
            <SplitBar
               heading={COPY.languages}
               segments={languages.map((language, i) => ({
                  key: language.name,
                  label: language.name,
                  weight: language.percent,
                  display: `${language.percent}%`,
                  color: languageColor(language.name, i),
               }))}
               scale={100}
            />
         )}
      </WideProfileCard>
   );
};

export default GitHubCard;
