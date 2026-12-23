import {
  LEVEL_ALLOWANCE_MS,
  MINUTE_MS,
  type LevelEvent,
  type LevelTime,
  type Open,
  type PlayDay,
  type SessionState,
} from './types';

const QUIET_MS = MINUTE_MS;

const startTime = (endsAtUsedMs: number, endsAt: number | null): LevelTime => ({
  endsAtUsedMs,
  endsAt,
  quietMs: 0,
  isRunning: false,
  hasRunInOvertime: false,
});

export const startLastLevel = ({ usedMs }: Open): LevelTime => startTime(usedMs + LEVEL_ALLOWANCE_MS, null);

export const startOtherLevel = ({ limitMs, byParent }: Open, { stop }: PlayDay): LevelTime =>
  startTime(limitMs + LEVEL_ALLOWANCE_MS, byParent ? null : stop + LEVEL_ALLOWANCE_MS);

const overtimeOf = ({ endsAtUsedMs, endsAt }: LevelTime, usedMs: number, now: number): number =>
  Math.max(usedMs - endsAtUsedMs, endsAt === null ? -Infinity : now - endsAt);

export const levelAfterStep = (
  level: LevelTime,
  { usedMs, addedMs, now }: { readonly usedMs: number; readonly addedMs: number; readonly now: number }
): LevelTime => ({
  ...level,
  quietMs: Math.max(0, Math.min(level.quietMs + addedMs, overtimeOf(level, usedMs, now))),
});

export const levelAfter = (level: LevelTime, { type, now }: LevelEvent, usedMs: number): LevelTime => {
  if (type === 'press') {
    return { ...level, quietMs: 0 };
  }
  if (type === 'run-start') {
    return { ...level, isRunning: true };
  }
  const isInOvertime = level.isRunning && overtimeOf(level, usedMs, now) > 0;
  return { ...level, isRunning: false, hasRunInOvertime: level.hasRunInOvertime || isInOvertime };
};

export const endOfTheQuiet = ({ level, countingSince, usedMs }: Open): number | null =>
  level === null || level.isRunning || countingSince === null
    ? null
    : countingSince + Math.max(0, -overtimeOf(level, usedMs, countingSince)) + QUIET_MS - level.quietMs;

export const isLevelOver = (state: SessionState): boolean => {
  if (state.kind !== 'open' || state.level === null) {
    return false;
  }
  const { hasRunInOvertime, isRunning, quietMs } = state.level;
  return hasRunInOvertime || (!isRunning && quietMs >= QUIET_MS);
};
