export interface FlowState {
   stage: number;
   pickedAt: number | null;
}

export interface FlowTiming {
   stepMs: number;
   idleMs: number;
   now: number;
}

export const INITIAL_FLOW: FlowState = { stage: 0, pickedAt: null };

export const pickStage = (stage: number, now: number): FlowState => ({
   stage,
   pickedAt: now,
});

export const advanceStage = (state: FlowState, count: number): FlowState => ({
   stage: (state.stage + 1) % count,
   pickedAt: null,
});

export const nextDelay = (
   state: FlowState,
   { stepMs, idleMs, now }: FlowTiming,
): number =>
   state.pickedAt === null
      ? stepMs
      : Math.max(0, state.pickedAt + idleMs - now);
