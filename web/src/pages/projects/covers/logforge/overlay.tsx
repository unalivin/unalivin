import { GREEN, RED } from "@/constants/theme";
import { Label, Packet } from "../kit/primitives";
import { W40, W55 } from "../kit/sceneTokens";
import type { TintProps } from "../kit/sceneTokens";
import { FRONT_ENDS, WIP_ORANGE } from "./layout";
import {
   AUDIT_PACKET,
   CASE_PACKET,
   COUNTERS,
   FIRE_PACKET,
   LINE_PACKET,
   stay,
} from "./timeline";

const COUNTER_TEXT = ["1/5", "2/5", "3/5", "4/5", "5/5"] as const;
const FRONT_END_NAMES = ["GUI", "TUI", "CLI"] as const;

const Overlay = ({ tint }: TintProps) => {
   const head = `${tint}b3`;
   return (
      <>
         <Packet color={tint} loop={LINE_PACKET} />
         <Packet color={RED} loop={FIRE_PACKET} />
         <Packet color={tint} loop={CASE_PACKET} />
         <Packet color={tint} loop={AUDIT_PACKET} />

         <Label at={[8, 13]} color={head}>
            SOURCES
         </Label>
         <Label at={[64, 13]} color={head}>
            PARSE
         </Label>
         <Label at={[124, 13]} color={head}>
            PROTECT
         </Label>
         <Label at={[184, 13]} color={head}>
            STORE
         </Label>
         <Label at={[244, 13]} color={head}>
            DETECT
         </Label>
         <Label at={[299, 9.5]} color={WIP_ORANGE} centered>
            WIP
         </Label>

         <Label at={[86, 28.5]} color={tint} loop={stay(0.11)}>
            5424
         </Label>
         <Label at={[161, 76]} color={GREEN} loop={stay(0.32)}>
            x2
         </Label>
         <Label at={[188, 82]} color={W40}>
            WAL
         </Label>
         <Label at={[210, 82]} color={W40}>
            FTS5
         </Label>
         <Label at={[262, 28.5]} color={W40}>
            T1110
         </Label>
         {COUNTERS.map((loop, i) => (
            <Label
               key={COUNTER_TEXT[i]}
               at={[278, 42]}
               color={i === COUNTERS.length - 1 ? RED : W55}
               centered
               loop={loop}
            >
               {COUNTER_TEXT[i]}
            </Label>
         ))}
         <Label at={[250, 81]} color={W40}>
            5 in 2m
         </Label>

         <Label at={[10, 106]} color={head}>
            ALERT
         </Label>
         <Label at={[116, 106]} color={head}>
            CASE
         </Label>
         <Label at={[222, 106]} color={head}>
            AUDIT
         </Label>
         <Label at={[87, 122.5]} color={RED} centered loop={stay(0.69)}>
            HIGH
         </Label>
         <Label at={[14, 145]} color={W55} loop={stay(0.69)}>
            5 events
         </Label>
         <Label at={[62, 145]} color={W40} loop={stay(0.69)}>
            src_ip
         </Label>
         <Label at={[240, 122.5]} color={W55} loop={stay(0.69)}>
            SHA-256
         </Label>

         <Label at={[160, 170.5]} color={W55} centered>
            SERVICE LAYER
         </Label>
         {FRONT_ENDS.map(([x, y], i) => (
            <Label key={FRONT_END_NAMES[i]} at={[x + 16, y + 7]} color={W55}>
               {FRONT_END_NAMES[i]}
            </Label>
         ))}
      </>
   );
};

export default Overlay;
