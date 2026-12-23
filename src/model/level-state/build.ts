import { gapUnder, isOnGo, menuAt, partUnder } from '../touch';
import { planRun } from './plan';
import { startReset } from './reset';
import { startRun } from './running';
import type { Cue } from '../cue';
import type { Point } from '../level';
import type { Part } from '../parts';
import type { LevelState, Step } from './state';

const PLACED: Cue = { at: 0, sound: 'thud' };
const PRESSED: Cue = { at: 0, sound: 'click' };
const OPENED: Cue = { at: 0, sound: 'pop' };

const choose = (state: LevelState, gap: number, part: Part): LevelState => {
  if (state.placement[gap] === part) {
    return state;
  }
  const placement = state.placement.with(gap, part);
  return { ...state, ...planRun(state.level, placement), stop: state.stop === gap ? null : state.stop };
};

export const tapMenu = (state: LevelState, gap: number, point: Point): Step => {
  const place = state.level.gaps[gap];
  const part = place ? partUnder(menuAt(state.level, place), point) : null;
  const closed = { ...state, menu: null };
  return part ? { state: choose(closed, gap, part), cues: [PLACED] } : { state: closed, cues: [] };
};

export const tapMachine = (state: LevelState, point: Point, now: number): Step => {
  const hasEnded = state.phase.kind === 'ended';
  if (isOnGo(point)) {
    return { state: hasEnded ? startReset(state, now, true) : startRun(state, now), cues: [PRESSED] };
  }
  const gap = gapUnder(state.level.gaps, point);
  if (gap === null) {
    return { state, cues: [] };
  }
  const machine = hasEnded ? startReset(state, now, false) : state;
  return { state: { ...machine, menu: { gap, openedAt: now } }, cues: [OPENED] };
};
