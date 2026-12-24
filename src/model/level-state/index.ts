import { isTouch } from '../touch';
import { wayOf } from '../way';
import { tapMachine, tapMenu } from './build';
import { canGo } from './go';
import { hintNow, type Hint } from './hint';
import { openingSeconds, OPENING_SECONDS, showWish, startBuilding, WAY } from './opening';
import { planRun } from './plan';
import { mixPositions, RESET_SECONDS } from './reset';
import { startRun, tickRun } from './running';
import type { Level, Placement, Point } from '../level';
import type { Positions, Run } from '../run';
import type { LevelState, Step } from './state';

export { canGo, hintNow, openingSeconds, OPENING_SECONDS, showWish, WAY };
export type { Hint, LevelState, Step };

export interface Moment {
  readonly run: Run;
  readonly t: number;
}

export const openLevel = (level: Level, placement: Placement, isLast = false): LevelState => {
  const full = level.gaps.map((_, i) => placement[i] ?? null);
  return {
    level,
    isLast,
    way: wayOf(level),
    ...planRun(level, full),
    lastRun: null,
    stop: null,
    quietSince: 0,
    buildingSince: 0,
    menu: null,
    phase: { kind: 'build' },
  };
};

const canTapMachine = ({ isLast, phase: { kind } }: LevelState): boolean =>
  kind !== 'run' && kind !== 'reset' && !(isLast && kind === 'ended');

export const tapLevel = (state: LevelState, point: Point, now: number): Step => {
  if (!isTouch(point)) {
    return { state, cues: [] };
  }
  const touched = { ...state, quietSince: now };
  if (state.menu !== null) {
    return tapMenu(touched, state.menu.gap, { point, now });
  }
  if (!canTapMachine(state)) {
    return { state, cues: [] };
  }
  return state.phase.kind === 'opening'
    ? { state: startBuilding(state, now), cues: [] }
    : tapMachine(touched, point, now);
};

export const tickLevel = (state: LevelState, now: number): Step => {
  const { phase } = state;
  if (phase.kind === 'run') {
    return tickRun(state, phase, now);
  }
  if (phase.kind === 'opening' && now - phase.startedAt >= openingSeconds(state.level)) {
    return { state: startBuilding(state, now), cues: [] };
  }
  if (phase.kind !== 'reset' || now - phase.startedAt < RESET_SECONDS) {
    return { state, cues: [] };
  }
  return {
    state: phase.runsAgain ? startRun({ ...state, buildingSince: null }, now) : startBuilding(state, now),
    cues: [],
  };
};

export const momentNow = ({ phase, run: current }: LevelState, now: number): Moment | null =>
  phase.kind === 'run' || phase.kind === 'ended' ? { run: current, t: now - phase.startedAt } : null;

export const hasWon = (state: LevelState, now: number): boolean => {
  const moment = momentNow(state, now);
  return moment !== null && moment.run.wonAt !== null && moment.t >= moment.run.wonAt;
};

export const positionsNow = (state: LevelState, now: number): Positions => {
  const { phase, start } = state;
  if (phase.kind === 'reset') {
    return mixPositions(phase.from, start, (now - phase.startedAt) / RESET_SECONDS);
  }
  const moment = momentNow(state, now);
  return moment ? moment.run.positionsAt(moment.t) : start;
};
