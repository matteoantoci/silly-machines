import { LEVEL_ALLOWANCE_MS, MINUTE_MS, type LastLevel, type LastLevelEvent, type SessionState } from './types';

const QUIET_MS = MINUTE_MS;

export const startLastLevel = (startedAt: number): LastLevel => ({
  startedAt,
  playedMs: 0,
  playedAtPressMs: 0,
  isRunning: false,
  hasRunPastAllowance: false,
});

export const lastLevelAfter = (last: LastLevel, { type }: LastLevelEvent): LastLevel => {
  if (type === 'press') {
    return { ...last, playedAtPressMs: last.playedMs };
  }
  if (type === 'run-start') {
    return { ...last, isRunning: true };
  }
  const isPastAllowance = last.isRunning && last.playedMs > LEVEL_ALLOWANCE_MS;
  return { ...last, isRunning: false, hasRunPastAllowance: last.hasRunPastAllowance || isPastAllowance };
};

export const quietLeft = ({ playedMs, playedAtPressMs }: LastLevel): number =>
  Math.max(LEVEL_ALLOWANCE_MS, playedAtPressMs) + QUIET_MS - playedMs;

export const isLastLevelOver = (state: SessionState): boolean => {
  if (state.kind !== 'open' || state.lastLevel === null) {
    return false;
  }
  const { lastLevel } = state;
  return lastLevel.hasRunPastAllowance || (!lastLevel.isRunning && quietLeft(lastLevel) <= 0);
};
