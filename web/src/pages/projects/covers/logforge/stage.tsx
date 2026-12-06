import type { ReactNode } from "react";
import { motion } from "motion/react";
import { GREEN, RED } from "@/constants/theme";
import { Bar, Panel, Wire } from "../kit/primitives";
import {
   NON_SCALING,
   W03,
   W10,
   W16,
   W25,
   W40,
   W55,
   W70,
   loopProps,
} from "../kit/sceneTokens";
import type { Box, Loop, TintProps } from "../kit/sceneTokens";
import LogIcon from "./icons";
import type { LogIconName } from "./icons";
import {
   ALERT,
   AUDIT,
   CASE,
   CASE_ROWS,
   DETECT,
   FRONT_ENDS,
   HASH_XS,
   PARSE,
   PROTECT,
   SERVICE,
   SOURCE_SLOTS,
   STORE,
   WIP_ORANGE,
   centerX,
} from "./layout";
import {
   FIRE_FLASH,
   FIRE_RING,
   FRONT_END_ON,
   HASH_ON,
   CASE_ON,
   STORE_RING,
   STORE_ROWS_ON,
   TICKS,
   blink,
   grow,
   lift,
   slice,
   stay,
   vanish,
} from "./timeline";

const DASHED = "3 3";
const SOURCE_ICONS: readonly LogIconName[] = ["file", "syslog", "json"];
const SOURCE_BLINK = [blink(1.9, 0.15), blink(2.3, 0.4), blink(1.6, 0.05)];
const PARSE_ROWS = [
   [52, 18],
   [61, 14],
   [70, 20],
   [79, 12],
] as const;
const TICK_HEIGHTS = [8, 11, 14, 17, 20] as const;
const CASE_BARS = [38, 52, 30] as const;
const FRONT_END_ICONS: readonly LogIconName[] = [
   "window",
   "terminal",
   "prompt",
];

const header = ([x, y, w]: Box) => `M${x},${y + 16}H${x + w}`;

const Reveal = ({
   loop,
   children,
}: Readonly<{ loop: Loop; children: ReactNode }>) => (
   <motion.g {...loopProps(loop)}>{children}</motion.g>
);

const Grow = ({
   loop,
   children,
}: Readonly<{ loop: Loop; children: ReactNode }>) => (
   <motion.g style={{ originX: 0 }} {...loopProps(loop)}>
      {children}
   </motion.g>
);

const Placeholder = ({
   box: [x, y, w, h],
   until,
}: Readonly<{ box: Box; until: number }>) => (
   <motion.rect
      {...loopProps(vanish(until))}
      x={x}
      y={y}
      width={w}
      height={h}
      rx={7}
      fill="none"
      stroke={W16}
      strokeDasharray={DASHED}
      vectorEffect={NON_SCALING}
   />
);

const Sources = ({ tint }: TintProps) => (
   <>
      {SOURCE_SLOTS.map(([x, y, w, h], i) => (
         <g key={y}>
            <Panel box={[x, y, w, h]} rx={5} />
            <LogIcon
               name={SOURCE_ICONS[i]}
               size={10}
               x={x + 5}
               y={y + 5}
               color={W70}
               width={1.4}
            />
            <Bar box={[x + 19, y + 6, 20, 3]} fill={W25} />
            <Bar box={[x + 19, y + 12, 12, 3]} fill={W16} />
            <motion.circle
               cx={x + w - 5}
               cy={y + 5}
               r={1.6}
               fill={tint}
               {...loopProps(SOURCE_BLINK[i])}
            />
         </g>
      ))}
      <Wire d="M52,30H58M52,54H58M52,78H58M58,30V78M58,54H64" />
   </>
);

const Parse = ({ tint }: TintProps) => (
   <>
      <Panel box={PARSE} />
      <Wire d={header(PARSE)} />
      <LogIcon name="parse" size={9} x={68} y={24} color={W70} />
      <Reveal loop={slice(0.09, 0.15)}>
         <Bar box={[70, 40, 36, 4]} fill={W25} />
         <Bar box={[70, 46, 22, 3]} fill={W16} />
      </Reveal>
      {PARSE_ROWS.map(([y, length], i) => (
         <Reveal key={y} loop={stay(0.13 + i * 0.02)}>
            <Bar box={[70, y, 11, 3.5]} fill={`${tint}99`} />
            <Bar box={[84, y, length, 3.5]} fill={W25} />
         </Reveal>
      ))}
   </>
);

const Protect = () => (
   <>
      <Panel box={PROTECT} />
      <Wire d={header(PROTECT)} />
      <LogIcon name="redact" size={9} x={128} y={24} color={W70} />
      <Bar box={[130, 42, 36, 4]} fill={W25} />
      <Bar box={[147, 42, 12, 4]} fill={W40} />
      <Grow loop={grow(0.22, 0.26)}>
         <Bar box={[147, 41.5, 12, 5]} fill={RED} />
      </Grow>
      <Bar box={[130, 49, 24, 3]} fill={W16} />
      <Wire d="M124,57H172" />
      <LogIcon name="merge" size={9} x={128} y={61} color={W70} />
      <Bar box={[130, 74, 26, 3.5]} fill={W25} />
      <Reveal loop={stay(0.25)}>
         <motion.g {...loopProps(lift(0.27, 0.31, -7))}>
            <Bar box={[130, 81, 26, 3.5]} fill={W25} />
         </motion.g>
      </Reveal>
   </>
);

const Store = ({ tint }: TintProps) => (
   <>
      <Panel box={STORE} />
      <Wire d={header(STORE)} />
      <LogIcon name="database" size={9} x={188} y={24} color={W70} />
      <ellipse
         cx={208}
         cy={44}
         rx={13}
         ry={4}
         fill={W03}
         stroke={W25}
         vectorEffect={NON_SCALING}
      />
      <Wire d="M195,44V66M221,44V66M195,66A13,4 0 0 0 221,66" stroke={W25} />
      <Wire d="M195,52A13,4 0 0 0 221,52M195,59A13,4 0 0 0 221,59" />
      {[52, 59, 66].map((y, i) => (
         <Reveal key={y} loop={stay(STORE_ROWS_ON[i])}>
            <Wire
               d={`M195,${y}A13,4 0 0 0 221,${y}`}
               stroke={tint}
               width={1.6}
            />
         </Reveal>
      ))}
      <motion.ellipse
         cx={208}
         cy={55}
         rx={14}
         ry={12}
         fill="none"
         stroke={tint}
         vectorEffect={NON_SCALING}
         style={{ originX: 0.5, originY: 0.5 }}
         {...loopProps(STORE_RING)}
      />
      <Wire d="M184,74H232" />
   </>
);

const Detect = ({ tint }: TintProps) => (
   <>
      <Panel box={DETECT} />
      <Wire d={header(DETECT)} />
      <LogIcon name="pulse" size={9} x={248} y={24} color={W70} />
      <line
         x1={250}
         y1={50}
         x2={306}
         y2={50}
         stroke={W25}
         strokeDasharray="2 2"
         vectorEffect={NON_SCALING}
      />
      <Wire d="M250,70H306" />
      {TICKS.map(({ x, loop }, i) => (
         <Reveal key={x} loop={loop}>
            <rect
               x={x - 1.5}
               y={70 - TICK_HEIGHTS[i]}
               width={3}
               height={TICK_HEIGHTS[i]}
               rx={1}
               fill={i === TICKS.length - 1 ? RED : tint}
            />
         </Reveal>
      ))}
      <motion.rect
         x={DETECT[0]}
         y={DETECT[1]}
         width={DETECT[2]}
         height={DETECT[3]}
         rx={7}
         fill="none"
         stroke={RED}
         vectorEffect={NON_SCALING}
         {...loopProps(FIRE_FLASH)}
      />
      <motion.circle
         cx={centerX(DETECT)}
         cy={54}
         r={9}
         fill="none"
         stroke={RED}
         vectorEffect={NON_SCALING}
         style={{ originX: 0.5, originY: 0.5 }}
         {...loopProps(FIRE_RING)}
      />
   </>
);

const AlertCard = () => (
   <>
      <Placeholder box={ALERT} until={0.69} />
      <Reveal loop={stay(0.69)}>
         <Panel box={ALERT} stroke={`${RED}66`} />
         <LogIcon name="bell" size={12} x={14} y={119} color={RED} />
         <Bar box={[32, 121, 40, 4]} fill={W25} />
         <Bar box={[32, 129, 28, 3]} fill={W16} />
         <rect
            x={76}
            y={118}
            width={22}
            height={9}
            rx={4.5}
            fill={`${RED}26`}
         />
         <Wire d="M14,138H98" />
      </Reveal>
   </>
);

const CaseCard = ({ tint }: TintProps) => (
   <>
      <Placeholder box={CASE} until={0.72} />
      <Reveal loop={stay(0.72)}>
         <Panel box={CASE} stroke={`${tint}66`} />
         <LogIcon name="case" size={10} x={194} y={117} color={W55} />
         <Wire d="M128,119V149" />
         {CASE_ROWS.map((y, i) => (
            <Reveal key={y} loop={stay(CASE_ON[i])}>
               <circle
                  cx={128}
                  cy={y}
                  r={2.2}
                  fill={i === CASE_ROWS.length - 1 ? GREEN : tint}
               />
               <Bar box={[136, y - 1.5, CASE_BARS[i], 3]} fill={W25} />
            </Reveal>
         ))}
      </Reveal>
   </>
);

const AuditCard = ({ tint }: TintProps) => (
   <>
      <Placeholder box={AUDIT} until={0.69} />
      <Reveal loop={stay(0.69)}>
         <Panel box={AUDIT} stroke={`${tint}66`} />
         <LogIcon name="chain" size={10} x={225} y={117} color={W55} />
      </Reveal>
      {HASH_XS.map((x, i) => (
         <Reveal key={x} loop={stay(HASH_ON[i])}>
            {i > 0 && <Wire d={`M${x - 4},137H${x}`} stroke={W40} />}
            <Panel box={[x, 130, 17, 14]} rx={3} fill={W10} stroke={W25} />
            <Bar box={[x + 3, 133.5, 11, 2.5]} fill={W40} />
            <Bar box={[x + 3, 138.5, 7, 2.5]} fill={i === 0 ? tint : W25} />
         </Reveal>
      ))}
   </>
);

const Service = ({ tint }: TintProps) => (
   <>
      <Panel box={SERVICE} rx={4.5} />
      {FRONT_ENDS.map((box, i) => {
         const [x, y] = box;
         return (
            <g key={x}>
               <Panel box={box} rx={4} />
               <LogIcon
                  name={FRONT_END_ICONS[i]}
                  size={9}
                  x={x + 4}
                  y={y + 2.5}
                  color={W70}
               />
               <motion.rect
                  x={x}
                  y={y}
                  width={box[2]}
                  height={box[3]}
                  rx={4}
                  fill={`${tint}26`}
                  {...loopProps(slice(FRONT_END_ON[i], FRONT_END_ON[i] + 0.07))}
               />
            </g>
         );
      })}
   </>
);

const Wiring = () => (
   <>
      <Wire d="M112,54H124M172,54H184M232,54H244" />
      <Wire d="M278,88V100H56V112M162,100V112M266,100V112" />
      <Wire d="M104,134H114M210,134H220" />
      <Wire d="M56,156V166M162,156V166M266,156V166" />
      <Wire d="M106,180V175M160,180V175M214,180V175" />
   </>
);

const Stage = ({ tint }: TintProps) => (
   <>
      <Wiring />
      <Sources tint={tint} />
      <Parse tint={tint} />
      <Protect />
      <Store tint={tint} />
      <Detect tint={tint} />
      <AlertCard />
      <CaseCard tint={tint} />
      <AuditCard tint={tint} />
      <Service tint={tint} />
      <rect
         x={284}
         y={4}
         width={30}
         height={11}
         rx={5.5}
         fill={`${WIP_ORANGE}2e`}
      />
   </>
);

export default Stage;
