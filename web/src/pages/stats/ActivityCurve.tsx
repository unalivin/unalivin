import { getStatsCopy } from "@data/personal";
import { fillTemplate } from "@utils/fillTemplate";
import PeakChart from "./PeakChart";

const COPY = getStatsCopy().platforms.leetcode;

interface ActivityCurveProps {
   weeks: number[];
   color: string;
   caption: string;
}

const ActivityCurve = ({
   weeks,
   color,
   caption,
}: Readonly<ActivityCurveProps>) => {
   const total = weeks.reduce((sum, n) => sum + n, 0);
   const peak = Math.max(...weeks, 0);
   return (
      <PeakChart
         values={weeks}
         floor={0}
         color={color}
         summary={fillTemplate(COPY.activity_summary, { total, peak })}
         peakLabel={(count) => fillTemplate(COPY.activity_peak, { count })}
         footer={[caption, "", fillTemplate(COPY.activity_total, { total })]}
      />
   );
};

export default ActivityCurve;
