import { useMemo } from "react";
import { getStatsCopy } from "@data/personal";
import { fillTemplate } from "@utils/fillTemplate";
import PeakChart from "./PeakChart";

const COPY = getStatsCopy().platforms.leetcode;

interface RatingCurveProps {
   history: [string, number][];
   color: string;
}

const RatingCurve = ({ history, color }: Readonly<RatingCurveProps>) => {
   const ratings = useMemo(
      () => history.map(([, rating]) => rating),
      [history],
   );
   if (history.length < 2) return null;
   const firstYear = history[0][0].slice(0, 4);
   const lastYear = history[history.length - 1][0].slice(0, 4);
   return (
      <PeakChart
         values={ratings}
         color={color}
         summary={fillTemplate(COPY.rating_summary, {
            first: ratings[0],
            first_year: firstYear,
            last: ratings[ratings.length - 1],
            last_year: lastYear,
            count: history.length,
            peak: Math.max(...ratings),
         })}
         peakLabel={(rating) => fillTemplate(COPY.rating_peak, { rating })}
         footer={[
            firstYear,
            fillTemplate(COPY.rating_contests, { count: history.length }),
            lastYear,
         ]}
      />
   );
};

export default RatingCurve;
