import { describe, expect, it } from "vitest";
import {
   INITIAL_FLOW,
   advanceStage,
   nextDelay,
   pickStage,
} from "@pages/projects/demos/flowAutoplay";

const TIMING = { stepMs: 4200, idleMs: 4000, now: 0 };

describe("flow autoplay", () => {
   it("starts on the first stage and waits one step", () => {
      expect(INITIAL_FLOW).toEqual({ stage: 0, pickedAt: null });
      expect(nextDelay(INITIAL_FLOW, TIMING)).toBe(4200);
   });

   it("advances in order and loops back to the first stage", () => {
      let state = INITIAL_FLOW;
      const seen: number[] = [state.stage];
      for (let step = 0; step < 6; step += 1) {
         state = advanceStage(state, 6);
         seen.push(state.stage);
      }
      expect(seen).toEqual([0, 1, 2, 3, 4, 5, 0]);
   });

   it("jumps to a picked stage and holds it for the idle pause", () => {
      const picked = pickStage(3, 1000);
      expect(picked).toEqual({ stage: 3, pickedAt: 1000 });
      expect(nextDelay(picked, { ...TIMING, now: 1500 })).toBe(3500);
      expect(nextDelay(picked, { ...TIMING, now: 5000 })).toBe(0);
      expect(nextDelay(picked, { ...TIMING, now: 9000 })).toBe(0);
   });

   it("resumes from the picked stage once the pause is over", () => {
      const picked = pickStage(3, 1000);
      expect(advanceStage(picked, 6)).toEqual({ stage: 4, pickedAt: null });
   });
});
