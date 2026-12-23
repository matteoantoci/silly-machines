import { startReset } from './reset';
import type { Phase, LevelState, Step } from './state';

const LOOK_AT_THE_STOP_SECONDS = 0.5;

export const startRun = (state: LevelState, now: number): LevelState => ({
  ...state,
  stop: null,
  phase: { kind: 'run', startedAt: now, heardUntil: -1 },
});

export const tickRun = (state: LevelState, phase: Extract<Phase, { kind: 'run' }>, now: number): Step => {
  const { seconds, stoppedAt, cues } = state.run;
  const { startedAt, heardUntil } = phase;
  const t = now - startedAt;
  const lastRun = { placement: state.placement, stop: stoppedAt };
  const due = cues.filter(({ at }) => at > heardUntil && at <= t);
  if (stoppedAt === null && t >= seconds) {
    return { state: { ...state, lastRun, phase: { kind: 'ended', startedAt } }, cues: due };
  }
  if (stoppedAt !== null && t >= seconds + LOOK_AT_THE_STOP_SECONDS) {
    return { state: { ...startReset(state, now, false), lastRun, stop: stoppedAt }, cues: due };
  }
  return { state: { ...state, phase: { ...phase, heardUntil: t } }, cues: due };
};
