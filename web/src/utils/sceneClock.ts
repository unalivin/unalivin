import {
   cancelFrame,
   frame,
   frameData,
   time,
   type ValueAnimationOptions,
} from "motion/react";

type Driver = NonNullable<ValueAnimationOptions["driver"]>;
type Update = Parameters<Driver>[0];

const STEP_MS = 1000 / 60;
const HIGH_REFRESH_MS = 1000 / 85;
const SAMPLE_FRAMES = 12;

type ClockMode = "sampling" | "clock" | "frames";
let mode: ClockMode = "sampling";
let decide: (useClock: boolean) => void = () => {};

export const sceneClockReady = new Promise<boolean>((resolve) => {
   decide = (useClock) => {
      mode = useClock ? "clock" : "frames";
      resolve(useClock);
   };
});

export const isSceneClockOff = () => mode === "frames";

if (typeof window === "undefined") {
   decide(false);
} else {
   const stamps: number[] = [];
   const sample = (stamp: number) => {
      stamps.push(stamp);
      if (stamps.length <= SAMPLE_FRAMES) {
         requestAnimationFrame(sample);
         return;
      }
      const gaps = stamps.slice(1).map((s, i) => s - stamps[i]);
      decide(Math.min(...gaps) < HIGH_REFRESH_MS);
   };
   requestAnimationFrame(sample);
}

const subscribers = new Map<Update, boolean>();
let timer = 0;
let due = 0;
let tickTime: number | undefined;

const run = () => {
   if (document.hidden) {
      timer = 0;
      return;
   }
   const now = performance.now();
   due += STEP_MS;
   if (due < now) due = now + STEP_MS;
   timer = window.setTimeout(run, due - now);
   tickTime = now;
   for (const [update, keepAlive] of subscribers) {
      if (!keepAlive) subscribers.delete(update);
      update(now);
   }
   tickTime = undefined;
   if (!subscribers.size) {
      window.clearTimeout(timer);
      timer = 0;
   }
};

const startClock = () => {
   due = performance.now() + STEP_MS;
   timer = window.setTimeout(run, STEP_MS);
};

export const onSceneTick = (update: Update, keepAlive = true) => {
   subscribers.set(update, keepAlive);
   if (!timer) startClock();
   return () => {
      subscribers.delete(update);
   };
};

const resumeOnShow = () => {
   if (!document.hidden && subscribers.size && !timer) startClock();
};
if (typeof document !== "undefined") {
   document.addEventListener("visibilitychange", resumeOnShow);
}

const frameDriver: Driver = (update) => {
   const pass = ({ timestamp }: { timestamp: number }) => update(timestamp);
   return {
      start: (keepAlive = true) => frame.update(pass, keepAlive),
      stop: () => cancelFrame(pass),
      now: () => (frameData.isProcessing ? frameData.timestamp : time.now()),
   };
};

const clockDriver: Driver = (update) => {
   let stop = () => {};
   return {
      start: (keepAlive = true) => {
         stop();
         stop = onSceneTick(update, keepAlive);
      },
      stop: () => stop(),
      now: () => tickTime ?? performance.now(),
   };
};

export const sceneDriver: Driver = (update) =>
   mode === "clock" ? clockDriver(update) : frameDriver(update);
