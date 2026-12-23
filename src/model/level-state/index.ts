import { tapMachine, tapMenu } from './build';
import { planRun } from './plan';
import { mixPositions, RESET_SECONDS } from './reset';
import { startRun, tickRun } from './running';
import type { Level, Placement, Point } from '../level';
import type { Positions, Run } from '../run';
import type { LevelState, Step } from './state';

export type { LevelState, Step };

export interface Moment {
  readonly run: Run;
  readonly t: number;
}

export const openLevel = (level: Level, placement: Placement): LevelState => {
  const full = level.gaps.map((_, i) => placement[i] ?? null);
  return { level, ...planRun(level, full), stop: null, menu: null, phase: { kind: 'build' } };
};

export const tapLevel = (state: LevelState, point: Point, now: number): Step => {
  if (state.menu !== null) {
    return tapMenu(state, state.menu.gap, point);
  }
  const { kind } = state.phase;
  return kind === 'build' || kind === 'ended' ? tapMachine(state, point, now) : { state, cues: [] };
};

export const tickLevel = (state: LevelState, now: number): Step => {
  const { phase } = state;
  if (phase.kind === 'run') {
    return tickRun(state, phase, now);
  }
  if (phase.kind !== 'reset' || now - phase.startedAt < RESET_SECONDS) {
    return { state, cues: [] };
  }
  return { state: phase.runsAgain ? startRun(state, now) : { ...state, phase: { kind: 'build' } }, cues: [] };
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
